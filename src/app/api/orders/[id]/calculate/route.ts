import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import {
  getOrderDetail,
  recalculateAndUpdateOrderTotals,
  requireOrderAccess,
} from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, id);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  await recalculateAndUpdateOrderTotals(db, id);
  const detail = await getOrderDetail(db, id);
  if (!detail) return jsonError("Order not found", 404);

  return NextResponse.json({ order: detail });
}
