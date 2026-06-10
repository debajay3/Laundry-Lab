import "./load-env";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  businessSettings,
  customers,
  rateCards,
  sequences,
  users,
} from "./schema";

async function main() {
  const { getDb } = await import("./client");
  const db = getDb();

  await db
    .insert(sequences)
    .values([
      { name: "order", lastValue: 0 },
      { name: "invoice", lastValue: 0 },
    ])
    .onConflictDoNothing();

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const deliveryHash = await bcrypt.hash("Delivery@123", 10);

  await db
    .insert(users)
    .values([
      {
        name: "Laundry Lab Admin",
        email: "admin@laundrylab.local",
        passwordHash: adminHash,
        role: "ADMIN",
        isActive: true,
      },
      {
        name: "Delivery Staff",
        email: "delivery@laundrylab.local",
        passwordHash: deliveryHash,
        role: "DELIVERY",
        isActive: true,
      },
    ])
    .onConflictDoNothing();

  const existingSettings = await db.select().from(businessSettings).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(businessSettings).values({
      businessName: "Laundry Lab",
      tagline: "Laundry & Dry Cleaning",
      phone: "+91 90000 00000",
      whatsappNumber: "+91 90000 00000",
      address: "Usha Bazar, Agartala, Tripura",
      gstin: "",
      invoiceFooter:
        "Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification.",
      defaultPaymentStatus: "PAY_ON_DELIVERY",
    });
  }

  const existingRates = await db.select().from(rateCards).limit(1);
  if (existingRates.length === 0) {
    await db.insert(rateCards).values([
      { itemName: "Shirt", serviceType: "Wash & Fold", rate: "15" },
      { itemName: "Shirt", serviceType: "Wash & Iron", rate: "25" },
      { itemName: "Pant", serviceType: "Wash & Iron", rate: "35" },
      { itemName: "T-shirt", serviceType: "Wash & Fold", rate: "15" },
      { itemName: "Saree", serviceType: "Dry Clean", rate: "180" },
      { itemName: "Suit", serviceType: "Dry Clean", rate: "250" },
      { itemName: "Shoes", serviceType: "Shoe Cleaning", rate: "199" },
    ]);
  }

  const existingCustomers = await db.select().from(customers).limit(1);
  if (existingCustomers.length === 0) {
    await db.insert(customers).values({
      name: "Sample Customer",
      phone: "+919876543210",
      address: "Usha Bazar, Agartala, Tripura",
    });
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
