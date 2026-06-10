import { and, count, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import type { SessionData } from "@/lib/auth/session";
import type { OrderStatus, PaymentStatus } from "@/lib/constants";
import type { Database } from "@/lib/db/client";
import {
  customers,
  invoices,
  orderItems,
  orders,
  rateCards,
  users,
} from "@/lib/db/schema";
import { nextSequence } from "@/lib/numbers";
import { getBusinessSettings } from "@/lib/services/business";
import {
  calculateLineAmount,
  calculateOrderTotals,
  parseAmount,
} from "@/lib/pricing";

export type OrderListFilters = {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  assignedDeliveryUserId?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
};

export function canAccessOrder(
  session: SessionData,
  order: { assignedDeliveryUserId: string | null },
) {
  if (session.role === "ADMIN") return true;
  return order.assignedDeliveryUserId === session.userId;
}

export async function getOrderById(db: Database, orderId: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  return order ?? null;
}

export async function requireOrderAccess(
  db: Database,
  session: SessionData,
  orderId: string,
) {
  const order = await getOrderById(db, orderId);
  if (!order) {
    return { error: "not_found" as const };
  }
  if (!canAccessOrder(session, order)) {
    return { error: "forbidden" as const };
  }
  return { order };
}

export async function getOrderItems(db: Database, orderId: string) {
  return db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(orderItems.createdAt);
}

export async function recalculateAndUpdateOrderTotals(
  db: Database,
  orderId: string,
) {
  const order = await getOrderById(db, orderId);
  if (!order) return null;

  const items = await getOrderItems(db, orderId);
  const totals = calculateOrderTotals({
    items: items.map((item) => ({
      quantity: item.quantity,
      rate: parseAmount(item.rate),
    })),
    deliveryCharge: parseAmount(order.deliveryCharge),
    discount: parseAmount(order.discount),
  });

  const [updated] = await db
    .update(orders)
    .set({
      subtotal: totals.subtotal.toFixed(2),
      deliveryCharge: totals.deliveryCharge.toFixed(2),
      discount: totals.discount.toFixed(2),
      totalAmount: totals.totalAmount.toFixed(2),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId))
    .returning();

  return updated ?? null;
}

export async function getOrderDetail(db: Database, orderId: string) {
  const order = await getOrderById(db, orderId);
  if (!order) return null;

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, order.customerId))
    .limit(1);

  let assignedDeliveryUser = null;
  if (order.assignedDeliveryUserId) {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
      })
      .from(users)
      .where(eq(users.id, order.assignedDeliveryUserId))
      .limit(1);
    assignedDeliveryUser = user ?? null;
  }

  const items = await getOrderItems(db, orderId);

  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .limit(1);

  return {
    ...serializeOrder(order),
    customer: customer
      ? {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          address: customer.address,
          landmark: customer.landmark,
          notes: customer.notes,
        }
      : null,
    assignedDeliveryUser,
    items: items.map(serializeOrderItem),
    invoice: invoice ? serializeInvoiceSummary(invoice) : null,
  };
}

export async function listOrders(
  db: Database,
  filters: OrderListFilters,
  options?: { assignedToUserId?: string },
) {
  const conditions = [];

  if (options?.assignedToUserId) {
    conditions.push(eq(orders.assignedDeliveryUserId, options.assignedToUserId));
  }

  if (filters.status) {
    conditions.push(eq(orders.status, filters.status));
  }
  if (filters.paymentStatus) {
    conditions.push(eq(orders.paymentStatus, filters.paymentStatus));
  }
  if (filters.assignedDeliveryUserId) {
    conditions.push(
      eq(orders.assignedDeliveryUserId, filters.assignedDeliveryUserId),
    );
  }
  if (filters.fromDate) {
    conditions.push(gte(orders.pickupScheduledAt, new Date(filters.fromDate)));
  }
  if (filters.toDate) {
    const end = new Date(filters.toDate);
    end.setHours(23, 59, 59, 999);
    conditions.push(lte(orders.pickupScheduledAt, end));
  }
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(
      or(
        ilike(orders.orderNumber, term),
        ilike(customers.name, term),
        ilike(customers.phone, term),
      ),
    );
  }

  const rows = await db
    .select({
      order: orders,
      customerName: customers.name,
      customerPhone: customers.phone,
      deliveryUserName: users.name,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(users, eq(orders.assignedDeliveryUserId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(orders.createdAt));

  return rows.map((row) => ({
    ...serializeOrder(row.order),
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    assignedDeliveryUserName: row.deliveryUserName,
  }));
}

export async function resolveRateCardItem(
  db: Database,
  rateCardId: string,
) {
  const [card] = await db
    .select()
    .from(rateCards)
    .where(and(eq(rateCards.id, rateCardId), eq(rateCards.isActive, true)))
    .limit(1);

  if (!card) return null;

  return {
    rateCardId: card.id,
    itemName: card.itemName,
    serviceType: card.serviceType,
    rate: parseAmount(card.rate),
  };
}

export function buildOrderItemValues(
  orderId: string,
  item: {
    rateCardId: string;
    itemName: string;
    serviceType: string;
    quantity: number;
    rate: number;
  },
) {
  const amount = calculateLineAmount(item.quantity, item.rate);
  return {
    orderId,
    rateCardId: item.rateCardId,
    itemName: item.itemName,
    serviceType: item.serviceType,
    quantity: item.quantity,
    rate: item.rate.toFixed(2),
    amount: amount.toFixed(2),
    updatedAt: new Date(),
  };
}

export function serializeOrder(order: typeof orders.$inferSelect) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    assignedDeliveryUserId: order.assignedDeliveryUserId,
    pickupAddress: order.pickupAddress,
    pickupScheduledAt: order.pickupScheduledAt?.toISOString() ?? null,
    pickupCompletedAt: order.pickupCompletedAt?.toISOString() ?? null,
    expectedDeliveryDate: order.expectedDeliveryDate,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    discount: order.discount,
    totalAmount: order.totalAmount,
    notes: order.notes,
    createdAt: order.createdAt?.toISOString() ?? null,
    updatedAt: order.updatedAt?.toISOString() ?? null,
  };
}

export function serializeOrderItem(item: typeof orderItems.$inferSelect) {
  return {
    id: item.id,
    orderId: item.orderId,
    rateCardId: item.rateCardId,
    itemName: item.itemName,
    serviceType: item.serviceType,
    quantity: item.quantity,
    rate: item.rate,
    amount: item.amount,
    createdAt: item.createdAt?.toISOString() ?? null,
    updatedAt: item.updatedAt?.toISOString() ?? null,
  };
}

function serializeInvoiceSummary(invoice: typeof invoices.$inferSelect) {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.invoiceDate,
    invoiceUrl: invoice.invoiceUrl,
    pdfUrl: invoice.pdfUrl,
    totalAmount: invoice.totalAmount,
  };
}

export async function getCustomerOrderStats(db: Database, customerId: string) {
  const [result] = await db
    .select({
      totalOrders: count(),
      lastOrderAt: sql<string | null>`max(${orders.createdAt})`,
    })
    .from(orders)
    .where(eq(orders.customerId, customerId));

  return {
    totalOrders: Number(result?.totalOrders ?? 0),
    lastOrderAt: result?.lastOrderAt ?? null,
  };
}

export async function findOrCreateCustomerByPhone(
  db: Database,
  data: { name: string; phone: string; address: string },
) {
  const phone = data.phone.trim();
  const [existing] = await db
    .select()
    .from(customers)
    .where(eq(customers.phone, phone))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(customers)
      .set({
        name: data.name.trim(),
        address: data.address.trim(),
        updatedAt: new Date(),
      })
      .where(eq(customers.id, existing.id))
      .returning();
    return updated ?? existing;
  }

  const [created] = await db
    .insert(customers)
    .values({
      name: data.name.trim(),
      phone,
      address: data.address.trim(),
    })
    .returning();

  return created;
}

export async function createPickupOrder(
  db: Database,
  input: {
    customerId: string;
    pickupAddress: string;
    assignedDeliveryUserId: string | null;
    pickupScheduledAt?: Date | null;
    expectedDeliveryDate?: string | null;
    paymentStatus?: PaymentStatus;
    notes?: string | null;
    status?: OrderStatus;
  },
) {
  const settings = await getBusinessSettings();
  const paymentStatus =
    input.paymentStatus ??
    (settings?.defaultPaymentStatus as PaymentStatus | undefined) ??
    "PAY_ON_DELIVERY";

  const orderNumber = await nextSequence(db, "order");
  const now = new Date();

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId: input.customerId,
      pickupAddress: input.pickupAddress,
      pickupScheduledAt: input.pickupScheduledAt ?? now,
      assignedDeliveryUserId: input.assignedDeliveryUserId,
      expectedDeliveryDate: input.expectedDeliveryDate ?? null,
      paymentStatus,
      notes: input.notes ?? null,
      status: input.status ?? "PICKUP_PENDING",
    })
    .returning();

  return order;
}
