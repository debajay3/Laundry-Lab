import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateOrderSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orders, users } from "@/lib/db/schema";
import {
  getOrderDetail,
  recalculateAndUpdateOrderTotals,
  requireOrderAccess,
  serializeOrder,
} from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, id);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  const detail = await getOrderDetail(db, id);
  if (!detail) return jsonError("Order not found", 404);

  return NextResponse.json({ order: detail });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, id);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  if (
    parsed.data.assignedDeliveryUserId !== undefined &&
    auth.session.role !== "ADMIN"
  ) {
    return jsonError("Only admins can reassign delivery staff", 403);
  }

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

  if (
    parsed.data.paymentStatus !== undefined &&
    auth.session.role !== "ADMIN"
  ) {
    return jsonError("Only admins can update payment status via this endpoint", 403);
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (parsed.data.pickupAddress !== undefined) {
    updates.pickupAddress = parsed.data.pickupAddress;
  }
  if (parsed.data.pickupScheduledAt !== undefined) {
    updates.pickupScheduledAt = parsed.data.pickupScheduledAt
      ? new Date(parsed.data.pickupScheduledAt)
      : null;
  }
  if (parsed.data.assignedDeliveryUserId !== undefined) {
    updates.assignedDeliveryUserId = parsed.data.assignedDeliveryUserId;
  }
  if (parsed.data.expectedDeliveryDate !== undefined) {
    updates.expectedDeliveryDate = parsed.data.expectedDeliveryDate;
  }
  if (parsed.data.deliveryCharge !== undefined) {
    updates.deliveryCharge = parsed.data.deliveryCharge.toFixed(2);
  }
  if (parsed.data.discount !== undefined) {
    updates.discount = parsed.data.discount.toFixed(2);
  }
  if (parsed.data.paymentStatus !== undefined) {
    updates.paymentStatus = parsed.data.paymentStatus;
  }
  if (parsed.data.notes !== undefined) {
    updates.notes = parsed.data.notes;
  }

  const [order] = await db
    .update(orders)
    .set(updates)
    .where(eq(orders.id, id))
    .returning();

  if (!order) return jsonError("Order not found", 404);

  await recalculateAndUpdateOrderTotals(db, id);
  const detail = await getOrderDetail(db, id);

  return NextResponse.json({ order: detail ?? serializeOrder(order) });
}
