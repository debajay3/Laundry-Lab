import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updatePaymentStatusSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { getOrderDetail } from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updatePaymentStatusSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const [order] = await db
    .update(orders)
    .set({
      paymentStatus: parsed.data.paymentStatus,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id))
    .returning();

  if (!order) return jsonError("Order not found", 404);

  const detail = await getOrderDetail(db, id);
  return NextResponse.json({ order: detail });
}
