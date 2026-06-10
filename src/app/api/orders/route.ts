import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { createOrderSchema, orderListQuerySchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { customers, orders, users } from "@/lib/db/schema";
import { nextSequence } from "@/lib/numbers";
import { getBusinessSettings } from "@/lib/services/business";
import { listOrders, serializeOrder } from "@/lib/services/orders";

export async function GET(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const parsed = orderListQuerySchema.safeParse({
    status: searchParams.get("status") ?? undefined,
    paymentStatus: searchParams.get("paymentStatus") ?? undefined,
    assignedDeliveryUserId:
      searchParams.get("assignedDeliveryUserId") ?? undefined,
    fromDate: searchParams.get("fromDate") ?? undefined,
    toDate: searchParams.get("toDate") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const orderList = await listOrders(db, parsed.data);

  return NextResponse.json({ orders: orderList });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, parsed.data.customerId))
    .limit(1);

  if (!customer) return jsonError("Customer not found", 404);

  if (parsed.data.assignedDeliveryUserId) {
    const [deliveryUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, parsed.data.assignedDeliveryUserId))
      .limit(1);

    if (!deliveryUser || deliveryUser.role !== "DELIVERY" || !deliveryUser.isActive) {
      return jsonError("Invalid delivery user", 400);
    }
  }

  const settings = await getBusinessSettings();
  const paymentStatus =
    parsed.data.paymentStatus ??
    settings?.defaultPaymentStatus ??
    "PAY_ON_DELIVERY";

  const orderNumber = await nextSequence(db, "order");

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId: parsed.data.customerId,
      pickupAddress: parsed.data.pickupAddress,
      pickupScheduledAt: parsed.data.pickupScheduledAt
        ? new Date(parsed.data.pickupScheduledAt)
        : null,
      assignedDeliveryUserId: parsed.data.assignedDeliveryUserId ?? null,
      expectedDeliveryDate: parsed.data.expectedDeliveryDate ?? null,
      paymentStatus,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  return NextResponse.json({ order: serializeOrder(order) }, { status: 201 });
}
