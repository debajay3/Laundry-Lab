import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import {
  createDeliveryWalkInOrderSchema,
  orderListQuerySchema,
} from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { customers } from "@/lib/db/schema";
import {
  createPickupOrder,
  findOrCreateCustomerByPhone,
  listOrders,
  serializeOrder,
} from "@/lib/services/orders";

export async function GET(request: Request) {
  const auth = await requireAuth(["DELIVERY"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const parsed = orderListQuerySchema.safeParse({
    status: searchParams.get("status") ?? undefined,
    paymentStatus: searchParams.get("paymentStatus") ?? undefined,
    fromDate: searchParams.get("fromDate") ?? undefined,
    toDate: searchParams.get("toDate") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const orderList = await listOrders(db, parsed.data, {
    assignedToUserId: auth.session.userId!,
  });

  return NextResponse.json({ orders: orderList });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["DELIVERY"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = createDeliveryWalkInOrderSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  let customerId = parsed.data.customerId;

  if (customerId) {
    const [existing] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!existing) return jsonError("Customer not found", 404);
  } else {
    const customer = await findOrCreateCustomerByPhone(db, {
      name: parsed.data.customerName!,
      phone: parsed.data.customerPhone!,
      address: parsed.data.customerAddress!,
    });
    customerId = customer.id;
  }

  const [customerRow] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);

  if (!customerRow) return jsonError("Customer not found", 404);

  const pickupAddress =
    parsed.data.pickupAddress?.trim() || customerRow.address;

  const order = await createPickupOrder(db, {
    customerId,
    pickupAddress,
    assignedDeliveryUserId: auth.session.userId!,
    pickupScheduledAt: new Date(),
    notes: parsed.data.notes ?? null,
    status: "PICKUP_STARTED",
  });

  return NextResponse.json(
    { order: serializeOrder(order), customer: customerRow },
    { status: 201 },
  );
}
