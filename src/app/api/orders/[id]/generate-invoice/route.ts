import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/guards";
import { getAppUrl } from "@/lib/app-url";
import { getDb } from "@/lib/db/client";
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { InvoiceError, generateInvoiceForOrder } from "@/lib/services/invoices";
import { requireOrderAccess } from "@/lib/services/orders";
import { formatDate } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = getDb();
  const access = await requireOrderAccess(db, auth.session, id);
  if (access.error === "not_found") return jsonError("Order not found", 404);
  if (access.error === "forbidden") return jsonError("Forbidden", 403);

  try {
    const result = await generateInvoiceForOrder(db, id);
    if (!result) return jsonError("Failed to generate invoice", 500);

    const { invoice, order, customer } = result;
    const invoiceLink = invoice.invoiceUrl ?? `${getAppUrl()}/invoice/${invoice.invoiceNumber}`;

    const whatsappMessage = customer
      ? buildInvoiceWhatsAppMessage({
          customerName: customer.name,
          invoiceNumber: invoice.invoiceNumber,
          pickupDate: formatDate(invoice.invoiceDate),
          expectedDeliveryDate: formatDate(order.expectedDeliveryDate),
          totalAmount: String(parseFloat(String(invoice.totalAmount))),
          invoiceLink,
        })
      : null;

    const whatsappUrl =
      customer && whatsappMessage
        ? buildWhatsAppUrl(customer.phone, whatsappMessage)
        : null;

    return NextResponse.json({
      invoice: result.invoice,
      order: result.order,
      customer: result.customer,
      items: result.items,
      business: result.business,
      whatsappUrl,
    });
  } catch (error) {
    if (error instanceof InvoiceError) {
      if (error.code === "already_exists") {
        return jsonError(error.message, 409);
      }
      if (error.code === "no_items") {
        return jsonError(error.message, 400);
      }
      return jsonError(error.message, 404);
    }
    throw error;
  }
}
