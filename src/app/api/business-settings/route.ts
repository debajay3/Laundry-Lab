import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { jsonError, parseJsonBody, zodErrorResponse } from "@/lib/api/response";
import { updateBusinessSettingsSchema } from "@/lib/api/schemas";
import { requireAuth } from "@/lib/auth/guards";
import { getDb } from "@/lib/db/client";
import { businessSettings } from "@/lib/db/schema";
import {
  ensureBusinessSettings,
  serializeBusinessSettings,
} from "@/lib/services/business";

export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const row = await ensureBusinessSettings();
    return NextResponse.json({ settings: serializeBusinessSettings(row) });
  } catch (error) {
    console.error("GET business-settings:", error);
    return jsonError(
      "Could not load business settings. Check the database connection.",
      500,
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody<unknown>(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = updateBusinessSettingsSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const db = getDb();
    const existing = await ensureBusinessSettings();

    const [settings] = await db
      .update(businessSettings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(businessSettings.id, existing.id))
      .returning();

    return NextResponse.json({
      settings: serializeBusinessSettings(settings),
    });
  } catch (error) {
    console.error("PUT business-settings:", error);
    return jsonError("Could not save business settings.", 500);
  }
}
