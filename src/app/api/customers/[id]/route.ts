import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateCustomerSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { customers } from "@/lib/db/schema";
import { getCustomerOrderStats } from "@/lib/services/orders";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);

  if (!customer) return jsonError("Customer not found", 404);

  const stats = await getCustomerOrderStats(db, id);

  return NextResponse.json({
    customer: {
      ...customer,
      totalOrders: stats.totalOrders,
      lastOrderAt: stats.lastOrderAt,
      createdAt: customer.createdAt?.toISOString() ?? null,
      updatedAt: customer.updatedAt?.toISOString() ?? null,
    },
  });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateCustomerSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const [customer] = await db
    .update(customers)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(customers.id, id))
    .returning();

  if (!customer) return jsonError("Customer not found", 404);

  return NextResponse.json({ customer });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();

  const stats = await getCustomerOrderStats(db, id);
  if (stats.totalOrders > 0) {
    return jsonError(
      "Cannot remove a customer who has orders. Cancel or complete their orders first.",
      409,
    );
  }

  const [deleted] = await db
    .delete(customers)
    .where(eq(customers.id, id))
    .returning({ id: customers.id });

  if (!deleted) return jsonError("Customer not found", 404);

  return NextResponse.json({ ok: true });
}
