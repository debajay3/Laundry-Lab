import { desc, ilike, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { createCustomerSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { customers } from "@/lib/db/schema";
import { getCustomerOrderStats } from "@/lib/services/orders";

export async function GET(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? undefined;

  const db = getDb();
  const rows = await db
    .select()
    .from(customers)
    .where(
      search
        ? or(
            ilike(customers.name, `%${search}%`),
            ilike(customers.phone, `%${search}%`),
          )
        : undefined,
    )
    .orderBy(desc(customers.createdAt));

  const result = await Promise.all(
    rows.map(async (customer) => {
      const stats = await getCustomerOrderStats(db, customer.id);
      return {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        landmark: customer.landmark,
        notes: customer.notes,
        totalOrders: stats.totalOrders,
        lastOrderAt: stats.lastOrderAt,
        createdAt: customer.createdAt?.toISOString() ?? null,
        updatedAt: customer.updatedAt?.toISOString() ?? null,
      };
    }),
  );

  return NextResponse.json({ customers: result });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = createCustomerSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const [customer] = await db
    .insert(customers)
    .values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      landmark: parsed.data.landmark,
      notes: parsed.data.notes,
    })
    .returning();

  return NextResponse.json({ customer }, { status: 201 });
}
