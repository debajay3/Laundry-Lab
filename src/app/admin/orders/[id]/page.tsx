import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OrderActions } from "./order-actions";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import type { OrderStatus, PaymentStatus } from "@/lib/constants";
import { invoicePublicUrl } from "@/lib/app-url";
import { getDb } from "@/lib/db/client";
import { getOrderDetail } from "@/lib/services/orders";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getOrderDetail(getDb(), id);
  if (!detail) notFound();

  const invoiceLink = detail.invoice
    ? detail.invoice.invoiceUrl ??
      invoicePublicUrl(detail.invoice.invoiceNumber)
    : null;

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/orders" className="text-sm text-primary">
          ← Back to orders
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{detail.orderNumber}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge>
            {ORDER_STATUS_LABELS[detail.status as OrderStatus] ?? detail.status}
          </Badge>
          <Badge tone="warning">
            {PAYMENT_STATUS_LABELS[detail.paymentStatus as PaymentStatus] ??
              detail.paymentStatus}
          </Badge>
        </div>
      </div>

      <Card className="space-y-1">
        <p className="font-semibold">{detail.customer?.name}</p>
        <p className="text-sm text-muted">{detail.customer?.phone}</p>
        <p className="text-sm">{detail.pickupAddress}</p>
        <p className="text-xs text-muted">
          Scheduled: {formatDateTime(detail.pickupScheduledAt)}
        </p>
        {detail.assignedDeliveryUser ? (
          <p className="text-xs text-muted">
            Delivery: {detail.assignedDeliveryUser.name}
          </p>
        ) : null}
      </Card>

      {detail.items.length > 0 ? (
        <Card className="space-y-2">
          <p className="font-semibold">Items</p>
          {detail.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between border-b border-border pb-2 text-sm"
            >
              <span>
                {item.itemName} · {item.serviceType} × {item.quantity}
              </span>
              <span>{formatCurrency(item.amount)}</span>
            </div>
          ))}
          <p className="text-right font-bold">
            Total: {formatCurrency(detail.totalAmount ?? 0)}
          </p>
        </Card>
      ) : null}

      {detail.invoice ? (
        <Card className="space-y-2">
          <p className="font-semibold">Invoice {detail.invoice.invoiceNumber}</p>
          {invoiceLink ? (
            <a href={invoiceLink} className="text-sm text-primary break-all">
              {invoiceLink}
            </a>
          ) : null}
          <a href={`/api/invoices/${detail.invoice.invoiceNumber}/pdf`}>
            <Button variant="secondary">Download PDF</Button>
          </a>
        </Card>
      ) : null}

      <OrderActions
        orderId={detail.id}
        status={detail.status}
        paymentStatus={detail.paymentStatus}
      />
    </div>
  );
}
