import { desc, ilike, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { customers } from "@/lib/db/schema";

export async function GET(request: Request) {
  const auth = await requireAuth(["DELIVERY"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() ?? "";

  const db = getDb();
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      address: customers.address,
    })
    .from(customers)
    .where(
      search
        ? or(
            ilike(customers.name, `%${search}%`),
            ilike(customers.phone, `%${search}%`),
          )
        : undefined,
    )
    .orderBy(desc(customers.createdAt))
    .limit(20);

  return NextResponse.json({ customers: rows });
}
