import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { rateCards } from "@/lib/db/schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();

  const [rateCard] = await db
    .update(rateCards)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(rateCards.id, id))
    .returning();

  if (!rateCard) return jsonError("Rate card not found", 404);

  return NextResponse.json({ rateCard });
}
