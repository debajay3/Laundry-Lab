import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateOrderItemSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orderItems } from "@/lib/db/schema";
import { calculateLineAmount } from "@/lib/pricing";
import {
  getOrderDetail,
  recalculateAndUpdateOrderTotals,
  requireOrderAccess,
  serializeOrderItem,
} from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string; itemId: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id: orderId, itemId } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateOrderItemSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, orderId);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  const [existing] = await db
    .select()
    .from(orderItems)
    .where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, orderId)))
    .limit(1);

  if (!existing) return jsonError("Order item not found", 404);

  const rate = parseFloat(existing.rate);
  const amount = calculateLineAmount(parsed.data.quantity, rate);

  const [item] = await db
    .update(orderItems)
    .set({
      quantity: parsed.data.quantity,
      amount: amount.toFixed(2),
      updatedAt: new Date(),
    })
    .where(eq(orderItems.id, itemId))
    .returning();

  await recalculateAndUpdateOrderTotals(db, orderId);
  const detail = await getOrderDetail(db, orderId);

  return NextResponse.json({ item: serializeOrderItem(item), order: detail });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id: orderId, itemId } = await context.params;
  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, orderId);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  const [deleted] = await db
    .delete(orderItems)
    .where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, orderId)))
    .returning();

  if (!deleted) return jsonError("Order item not found", 404);

  await recalculateAndUpdateOrderTotals(db, orderId);
  const detail = await getOrderDetail(db, orderId);

  return NextResponse.json({ order: detail });
}
