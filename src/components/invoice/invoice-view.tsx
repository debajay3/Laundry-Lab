import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import type { PaymentStatus } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";

type InvoiceViewProps = {
  business: {
    businessName: string;
    tagline: string | null;
    phone: string | null;
    address: string | null;
    gstin: string | null;
    logoUrl: string | null;
    invoiceFooter: string | null;
  } | null;
  invoice: {
    invoiceNumber: string;
    invoiceDate: string;
    subtotal: string;
    deliveryCharge: string;
    discount: string;
    totalAmount: string;
  };
  order: {
    orderNumber: string;
    paymentStatus: string;
    expectedDeliveryDate: string | null;
    pickupAddress: string;
    pickupCompletedAt: string | null;
  };
  customer: {
    name: string;
    phone: string;
    address: string;
  } | null;
  items: {
    itemName: string;
    serviceType: string;
    quantity: number;
    rate: string;
    amount: string;
  }[];
};

export function InvoiceView({
  business,
  invoice,
  order,
  customer,
  items,
}: InvoiceViewProps) {
  const paymentLabel =
    PAYMENT_STATUS_LABELS[order.paymentStatus as PaymentStatus] ??
    order.paymentStatus;

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <header className="text-center">
        {business?.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={business.logoUrl}
            alt={business.businessName}
            className="mx-auto mb-2 h-12 object-contain"
          />
        ) : null}
        <h1 className="text-xl font-bold text-primary">
          {business?.businessName ?? "Laundry Lab"}
        </h1>
        <p className="text-sm text-muted">
          {business?.tagline ?? "Laundry & Dry Cleaning"}
        </p>
        {business?.phone ? (
          <p className="text-sm">{business.phone}</p>
        ) : null}
        {business?.address ? (
          <p className="text-sm text-muted">{business.address}</p>
        ) : null}
        {business?.gstin ? (
          <p className="text-xs text-muted">GSTIN: {business.gstin}</p>
        ) : null}
      </header>

      <Card className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Invoice</span>
          <span className="font-semibold">{invoice.invoiceNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Date</span>
          <span>{formatDate(invoice.invoiceDate)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Order</span>
          <span>{order.orderNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Payment</span>
          <Badge tone={order.paymentStatus === "PAID" ? "success" : "default"}>
            {paymentLabel}
          </Badge>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Expected delivery</span>
          <span>{formatDate(order.expectedDeliveryDate)}</span>
        </div>
      </Card>

      {customer ? (
        <Card className="space-y-1 text-sm">
          <p className="font-semibold">{customer.name}</p>
          <p className="text-muted">{customer.phone}</p>
          <p>{order.pickupAddress || customer.address}</p>
        </Card>
      ) : null}

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-background text-left text-xs text-muted">
              <th className="p-3">Item</th>
              <th className="p-3">Qty</th>
              <th className="p-3 text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={`${item.itemName}-${index}`} className="border-b border-border">
                <td className="p-3">
                  <p className="font-medium">{item.itemName}</p>
                  <p className="text-xs text-muted">{item.serviceType}</p>
                  <p className="text-xs text-muted">
                    {formatCurrency(item.rate)} × {item.quantity}
                  </p>
                </td>
                <td className="p-3">{item.quantity}</td>
                <td className="p-3 text-right">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(invoice.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery charge</span>
          <span>{formatCurrency(invoice.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between">
          <span>Discount</span>
          <span>-{formatCurrency(invoice.discount)}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
          <span>Total payable</span>
          <span className="text-primary">
            {formatCurrency(invoice.totalAmount)}
          </span>
        </div>
      </Card>

      <p className="text-center text-xs text-muted">
        {business?.invoiceFooter ??
          "Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification."}
      </p>
    </div>
  );
}
