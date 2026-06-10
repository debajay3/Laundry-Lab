import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import {
  createRateCardSchema,
  rateCardListQuerySchema,
} from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { rateCards } from "@/lib/db/schema";

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const query = rateCardListQuerySchema.safeParse({
    activeOnly: searchParams.get("activeOnly") ?? undefined,
  });

  const db = getDb();
  const activeOnly = query.success ? query.data.activeOnly : undefined;

  const rows = await db
    .select()
    .from(rateCards)
    .where(activeOnly ? eq(rateCards.isActive, true) : undefined)
    .orderBy(desc(rateCards.createdAt));

  return NextResponse.json({ rateCards: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = createRateCardSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const db = getDb();
  const [rateCard] = await db
    .insert(rateCards)
    .values({
      itemName: parsed.data.itemName,
      serviceType: parsed.data.serviceType,
      rate: parsed.data.rate.toFixed(2),
    })
    .returning();

  return NextResponse.json({ rateCard }, { status: 201 });
}
