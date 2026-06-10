import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateOrderStatusSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { getOrderDetail, requireOrderAccess } from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, id);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  const [order] = await db
    .update(orders)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning();

  if (!order) return jsonError("Order not found", 404);

  const detail = await getOrderDetail(db, id);
  return NextResponse.json({ order: detail });
}
