import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { orders, users } from "@/lib/db/schema";

type RouteContext = { params: Promise<{ id: string }> };

const blockingStatuses = ["PICKUP_PENDING", "PICKUP_STARTED"];

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!user) return jsonError("User not found", 404);
  if (user.role !== "DELIVERY") {
    return jsonError("Only delivery staff can be removed from this screen", 400);
  }

  const [activeAssignment] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.assignedDeliveryUserId, id),
        inArray(orders.status, blockingStatuses),
      ),
    )
    .limit(1);

  if (activeAssignment) {
    return jsonError(
      "Cannot remove delivery staff with active pickup assignments. Reassign or complete those orders first.",
      409,
    );
  }

  if (!user.isActive) {
    return NextResponse.json({ ok: true, user: { id: user.id, isActive: false } });
  }

  const [updated] = await db
    .update(users)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      isActive: users.isActive,
    });

  return NextResponse.json({ ok: true, user: updated });
}
