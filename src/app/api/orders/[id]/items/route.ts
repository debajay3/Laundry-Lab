import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { createOrderItemSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orderItems } from "@/lib/db/schema";
import {
  buildOrderItemValues,
  getOrderDetail,
  recalculateAndUpdateOrderTotals,
  requireOrderAccess,
  resolveRateCardItem,
  serializeOrderItem,
} from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id: orderId } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = createOrderItemSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, orderId);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  const rateCard = await resolveRateCardItem(db, parsed.data.rateCardId);
  if (!rateCard) return jsonError("Rate card not found or inactive", 400);

  const values = buildOrderItemValues(orderId, {
    ...rateCard,
    quantity: parsed.data.quantity,
  });

  const [item] = await db.insert(orderItems).values(values).returning();
  await recalculateAndUpdateOrderTotals(db, orderId);

  const detail = await getOrderDetail(db, orderId);
  return NextResponse.json(
    { item: serializeOrderItem(item), order: detail },
    { status: 201 },
  );
}
