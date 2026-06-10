import { notFound } from "next/navigation";
import { InvoiceView } from "@/components/invoice/invoice-view";
import { getDb } from "@/lib/db/client";
import { getInvoiceByNumber } from "@/lib/services/invoices";

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ invoiceNumber: string }>;
}) {
  const { invoiceNumber } = await params;
  const data = await getInvoiceByNumber(getDb(), invoiceNumber);
  if (!data) notFound();

  return (
    <InvoiceView
      business={data.business}
      invoice={{
        invoiceNumber: data.invoice.invoiceNumber,
        invoiceDate: data.invoice.invoiceDate,
        subtotal: String(data.invoice.subtotal),
        deliveryCharge: String(data.invoice.deliveryCharge),
        discount: String(data.invoice.discount),
        totalAmount: String(data.invoice.totalAmount),
      }}
      order={{
        orderNumber: data.order.orderNumber,
        paymentStatus: data.order.paymentStatus,
        expectedDeliveryDate: data.order.expectedDeliveryDate,
        pickupAddress: data.order.pickupAddress,
        pickupCompletedAt: data.order.pickupCompletedAt,
      }}
      customer={data.customer}
      items={data.items.map((item) => ({
        itemName: item.itemName,
        serviceType: item.serviceType,
        quantity: item.quantity,
        rate: String(item.rate),
        amount: String(item.amount),
      }))}
    />
  );
}
