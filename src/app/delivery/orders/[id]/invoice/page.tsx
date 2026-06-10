import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { invoicePublicUrl } from "@/lib/app-url";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import type { PaymentStatus } from "@/lib/constants";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getInvoiceByNumber } from "@/lib/services/invoices";
import { getOrderDetail, requireOrderAccess } from "@/lib/services/orders";
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function DeliveryInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const db = getDb();
  const access = await requireOrderAccess(db, session, id);
  if (access.error) notFound();

  const detail = await getOrderDetail(db, id);
  if (!detail?.invoice) notFound();

  const invoiceData = await getInvoiceByNumber(db, detail.invoice.invoiceNumber);
  if (!invoiceData) notFound();

  const invoiceLink =
    detail.invoice.invoiceUrl ??
    invoicePublicUrl(detail.invoice.invoiceNumber);

  const whatsappUrl =
    invoiceData.customer && invoiceData.invoice
      ? buildWhatsAppUrl(
          invoiceData.customer.phone,
          buildInvoiceWhatsAppMessage({
            customerName: invoiceData.customer.name,
            invoiceNumber: invoiceData.invoice.invoiceNumber,
            pickupDate: formatDate(invoiceData.invoice.invoiceDate),
            expectedDeliveryDate: formatDate(
              invoiceData.order.expectedDeliveryDate,
            ),
            totalAmount: String(parseFloat(String(invoiceData.invoice.totalAmount))),
            invoiceLink,
          }),
        )
      : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Invoice generated</h1>
      <Card className="space-y-2">
        <p className="text-sm text-muted">Invoice number</p>
        <p className="text-2xl font-bold text-primary">
          {detail.invoice.invoiceNumber}
        </p>
        <p className="text-lg font-semibold">
          {formatCurrency(detail.invoice.totalAmount)}
        </p>
        <p className="text-sm">
          Payment:{" "}
          {PAYMENT_STATUS_LABELS[
            detail.paymentStatus as PaymentStatus
          ] ?? detail.paymentStatus}
        </p>
        <p className="break-all text-sm text-primary">{invoiceLink}</p>
      </Card>

      <div className="flex flex-col gap-3">
        {whatsappUrl ? (
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            <Button fullWidth>Send on WhatsApp</Button>
          </a>
        ) : (
          <p className="text-sm text-warning">
            Customer phone missing — cannot open WhatsApp.
          </p>
        )}
        <a
          href={`/api/invoices/${detail.invoice.invoiceNumber}/pdf`}
          target="_blank"
          rel="noreferrer"
        >
          <Button variant="secondary" fullWidth>
            Download PDF
          </Button>
        </a>
        <Link href="/delivery">
          <Button variant="ghost" fullWidth>
            Back to pickups
          </Button>
        </Link>
      </div>
    </div>
  );
}
