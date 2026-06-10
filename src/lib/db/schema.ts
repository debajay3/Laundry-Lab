import {
  boolean,
  date,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  landmark: text("landmark"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const rateCards = pgTable("rate_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  itemName: text("item_name").notNull(),
  serviceType: text("service_type").notNull(),
  rate: numeric("rate", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id),
  assignedDeliveryUserId: uuid("assigned_delivery_user_id").references(
    () => users.id,
  ),
  pickupAddress: text("pickup_address").notNull(),
  pickupScheduledAt: timestamp("pickup_scheduled_at", { withTimezone: true }),
  pickupCompletedAt: timestamp("pickup_completed_at", { withTimezone: true }),
  expectedDeliveryDate: date("expected_delivery_date"),
  status: text("status").notNull().default("PICKUP_PENDING"),
  paymentStatus: text("payment_status").notNull().default("PAY_ON_DELIVERY"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).default("0"),
  deliveryCharge: numeric("delivery_charge", { precision: 10, scale: 2 }).default(
    "0",
  ),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).default(
    "0",
  ),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  rateCardId: uuid("rate_card_id").references(() => rateCards.id),
  itemName: text("item_name").notNull(),
  serviceType: text("service_type").notNull(),
  quantity: integer("quantity").notNull(),
  rate: numeric("rate", { precision: 10, scale: 2 }).notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  orderId: uuid("order_id")
    .notNull()
    .unique()
    .references(() => orders.id),
  invoiceDate: date("invoice_date").notNull(),
  invoiceUrl: text("invoice_url"),
  pdfUrl: text("pdf_url"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  deliveryCharge: numeric("delivery_charge", { precision: 10, scale: 2 }).default(
    "0",
  ),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const businessSettings = pgTable("business_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  businessName: text("business_name").notNull().default("Laundry Lab"),
  tagline: text("tagline").default("Laundry & Dry Cleaning"),
  phone: text("phone"),
  whatsappNumber: text("whatsapp_number"),
  address: text("address"),
  gstin: text("gstin"),
  logoUrl: text("logo_url"),
  invoiceFooter: text("invoice_footer").default(
    "Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification.",
  ),
  defaultPaymentStatus: text("default_payment_status").default(
    "PAY_ON_DELIVERY",
  ),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const sequences = pgTable("sequences", {
  name: text("name").primaryKey(),
  lastValue: integer("last_value").notNull().default(0),
});
