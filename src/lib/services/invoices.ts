import { eq } from "drizzle-orm";
import PDFDocument from "pdfkit";
import { invoicePublicUrl } from "@/lib/app-url";
import type { Database } from "@/lib/db/client";
import { customers, invoices, orders } from "@/lib/db/schema";
import { nextSequence } from "@/lib/numbers";
import { parseAmount } from "@/lib/pricing";
import { getBusinessSettings } from "@/lib/services/business";
import {
  getOrderById,
  getOrderItems,
  recalculateAndUpdateOrderTotals,
  serializeOrderItem,
} from "@/lib/services/orders";
import { formatCurrency, formatDate } from "@/lib/utils";

export class InvoiceError extends Error {
  constructor(
    message: string,
    public code:
      | "not_found"
      | "already_exists"
      | "no_items"
      | "order_not_found",
  ) {
    super(message);
    this.name = "InvoiceError";
  }
}

export async function getInvoiceByNumber(db: Database, invoiceNumber: string) {
  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.invoiceNumber, invoiceNumber))
    .limit(1);

  if (!invoice) return null;

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, invoice.orderId))
    .limit(1);

  if (!order) return null;

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, order.customerId))
    .limit(1);

  const items = await getOrderItems(db, order.id);
  const settings = await getBusinessSettings();

  return {
    invoice: serializeInvoice(invoice),
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      pickupCompletedAt: order.pickupCompletedAt?.toISOString() ?? null,
      expectedDeliveryDate: order.expectedDeliveryDate,
      pickupAddress: order.pickupAddress,
    },
    customer: customer
      ? {
          name: customer.name,
          phone: customer.phone,
          address: customer.address,
          landmark: customer.landmark,
        }
      : null,
    items: items.map(serializeOrderItem),
    business: settings
      ? {
          businessName: settings.businessName,
          tagline: settings.tagline,
          phone: settings.phone,
          whatsappNumber: settings.whatsappNumber,
          address: settings.address,
          gstin: settings.gstin,
          logoUrl: settings.logoUrl,
          invoiceFooter: settings.invoiceFooter,
        }
      : null,
  };
}

export async function generateInvoiceForOrder(db: Database, orderId: string) {
  const order = await getOrderById(db, orderId);
  if (!order) {
    throw new InvoiceError("Order not found", "order_not_found");
  }

  const [existing] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .limit(1);

  if (existing) {
    throw new InvoiceError("Invoice already exists for this order", "already_exists");
  }

  const items = await getOrderItems(db, orderId);
  if (items.length === 0) {
    throw new InvoiceError("Order has no items", "no_items");
  }

  const updatedOrder = await recalculateAndUpdateOrderTotals(db, orderId);
  if (!updatedOrder) {
    throw new InvoiceError("Order not found", "order_not_found");
  }

  const invoiceNumber = await nextSequence(db, "invoice");
  const publicUrl = invoicePublicUrl(invoiceNumber);
  const today = new Date().toISOString().slice(0, 10);

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId,
      invoiceDate: today,
      invoiceUrl: publicUrl,
      subtotal: updatedOrder.subtotal ?? "0",
      deliveryCharge: updatedOrder.deliveryCharge ?? "0",
      discount: updatedOrder.discount ?? "0",
      totalAmount: updatedOrder.totalAmount ?? "0",
    })
    .returning();

  const now = new Date();
  await db
    .update(orders)
    .set({
      status: "PICKED_UP",
      pickupCompletedAt: now,
      updatedAt: now,
    })
    .where(eq(orders.id, orderId));

  const detail = await getInvoiceByNumber(db, invoice.invoiceNumber);
  return detail;
}

export function serializeInvoice(invoice: typeof invoices.$inferSelect) {
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    orderId: invoice.orderId,
    invoiceDate: invoice.invoiceDate,
    invoiceUrl: invoice.invoiceUrl,
    pdfUrl: invoice.pdfUrl,
    subtotal: invoice.subtotal,
    deliveryCharge: invoice.deliveryCharge,
    discount: invoice.discount,
    totalAmount: invoice.totalAmount,
    createdAt: invoice.createdAt?.toISOString() ?? null,
    updatedAt: invoice.updatedAt?.toISOString() ?? null,
  };
}

export async function generateInvoicePdfBuffer(
  db: Database,
  invoiceNumber: string,
): Promise<Buffer> {
  const data = await getInvoiceByNumber(db, invoiceNumber);
  if (!data) {
    throw new InvoiceError("Invoice not found", "not_found");
  }

  const { invoice, order, customer, items, business } = data;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const businessName = business?.businessName ?? "Laundry Lab";
    const tagline = business?.tagline ?? "Laundry & Dry Cleaning";

    doc.fontSize(20).text(businessName, { align: "center" });
    doc.fontSize(11).fillColor("#64748B").text(tagline, { align: "center" });
    doc.fillColor("#000000");

    if (business?.address) {
      doc.moveDown(0.5).fontSize(10).text(business.address, { align: "center" });
    }
    if (business?.phone) {
      doc.fontSize(10).text(`Phone: ${business.phone}`, { align: "center" });
    }
    if (business?.gstin) {
      doc.fontSize(10).text(`GSTIN: ${business.gstin}`, { align: "center" });
    }

    doc.moveDown(1.5).fontSize(14).text("INVOICE", { align: "center" });
    doc.moveDown(0.5).fontSize(10);
    doc.text(`Invoice No: ${invoice.invoiceNumber}`);
    doc.text(`Order ID: ${order.orderNumber}`);
    doc.text(`Invoice Date: ${formatDate(invoice.invoiceDate)}`);
    doc.text(`Pickup Date: ${formatDate(invoice.invoiceDate)}`);
    if (order.expectedDeliveryDate) {
      doc.text(`Expected Delivery: ${formatDate(order.expectedDeliveryDate)}`);
    }
    doc.text(`Payment Status: ${order.paymentStatus}`);

    doc.moveDown(1).fontSize(12).text("Customer Details");
    doc.fontSize(10);
    if (customer) {
      doc.text(`Name: ${customer.name}`);
      doc.text(`Phone: ${customer.phone}`);
      doc.text(`Address: ${customer.address}`);
    }

    doc.moveDown(1).fontSize(12).text("Items");
    doc.moveDown(0.3).fontSize(9);

    const colX = { item: 50, service: 180, qty: 320, rate: 380, amount: 460 };
    doc.text("Item", colX.item, doc.y, { width: 120, continued: false });
    const headerY = doc.y - 12;
    doc.text("Service", colX.service, headerY);
    doc.text("Qty", colX.qty, headerY);
    doc.text("Rate", colX.rate, headerY);
    doc.text("Amount", colX.amount, headerY);
    doc.moveDown(0.5);

    for (const item of items) {
      const y = doc.y;
      doc.text(item.itemName, colX.item, y, { width: 120 });
      doc.text(item.serviceType, colX.service, y, { width: 130 });
      doc.text(String(item.quantity), colX.qty, y);
      doc.text(formatCurrency(parseAmount(item.rate)), colX.rate, y);
      doc.text(formatCurrency(parseAmount(item.amount)), colX.amount, y);
      doc.moveDown(0.8);
    }

    doc.moveDown(0.5).fontSize(10);
    doc.text(`Subtotal: ${formatCurrency(parseAmount(invoice.subtotal))}`, {
      align: "right",
    });
    doc.text(
      `Delivery Charge: ${formatCurrency(parseAmount(invoice.deliveryCharge))}`,
      { align: "right" },
    );
    doc.text(`Discount: ${formatCurrency(parseAmount(invoice.discount))}`, {
      align: "right",
    });
    doc
      .fontSize(12)
      .text(`Total Payable: ${formatCurrency(parseAmount(invoice.totalAmount))}`, {
        align: "right",
      });

    const footer =
      business?.invoiceFooter ??
      "Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification.";
    doc.moveDown(2).fontSize(9).fillColor("#64748B").text(footer, {
      align: "center",
    });

    doc.end();
  });
}

export async function updateInvoicePdfUrl(
  db: Database,
  invoiceNumber: string,
  pdfUrl: string,
) {
  await db
    .update(invoices)
    .set({ pdfUrl, updatedAt: new Date() })
    .where(eq(invoices.invoiceNumber, invoiceNumber));
}
