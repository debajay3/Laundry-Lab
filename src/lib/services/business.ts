import { getDb } from "@/lib/db/client";
import { businessSettings } from "@/lib/db/schema";

export function serializeBusinessSettings(
  row: typeof businessSettings.$inferSelect,
) {
  return {
    businessName: row.businessName,
    tagline: row.tagline ?? "",
    phone: row.phone ?? "",
    whatsappNumber: row.whatsappNumber ?? "",
    address: row.address ?? "",
    gstin: row.gstin ?? "",
    logoUrl: row.logoUrl ?? "",
    invoiceFooter: row.invoiceFooter ?? "",
    defaultPaymentStatus: row.defaultPaymentStatus ?? "PAY_ON_DELIVERY",
  };
}

export async function getBusinessSettings() {
  const db = getDb();
  const rows = await db.select().from(businessSettings).limit(1);
  return rows[0] ?? null;
}

export async function ensureBusinessSettings() {
  const existing = await getBusinessSettings();
  if (existing) return existing;

  const db = getDb();
  const [created] = await db
    .insert(businessSettings)
    .values({
      businessName: "Laundry Lab",
      tagline: "Laundry & Dry Cleaning",
    })
    .returning();

  return created;
}
