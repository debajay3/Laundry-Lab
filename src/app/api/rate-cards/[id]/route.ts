import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateRateCardSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { rateCards } from "@/lib/db/schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateRateCardSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.itemName !== undefined) updates.itemName = parsed.data.itemName;
  if (parsed.data.serviceType !== undefined) {
    updates.serviceType = parsed.data.serviceType;
  }
  if (parsed.data.rate !== undefined) {
    updates.rate = parsed.data.rate.toFixed(2);
  }

  const db = getDb();
  const [rateCard] = await db
    .update(rateCards)
    .set(updates)
    .where(eq(rateCards.id, id))
    .returning();

  if (!rateCard) return jsonError("Rate card not found", 404);

  return NextResponse.json({ rateCard });
}
