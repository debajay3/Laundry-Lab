import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import type { OrderStatus, PaymentStatus } from "@/lib/constants";
import { getDb } from "@/lib/db/client";
import { listOrders } from "@/lib/services/orders";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await listOrders(getDb(), {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Orders</h1>
        <Link href="/admin/orders/new">
          <Button>Create pickup order</Button>
        </Link>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <Card key={order.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm">{order.customerName}</p>
                <p className="text-xs text-muted">
                  {formatDateTime(order.pickupScheduledAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge>
                  {ORDER_STATUS_LABELS[order.status as OrderStatus] ??
                    order.status}
                </Badge>
                <Badge tone="warning">
                  {PAYMENT_STATUS_LABELS[
                    order.paymentStatus as PaymentStatus
                  ] ?? order.paymentStatus}
                </Badge>
              </div>
            </div>
            <p className="mt-2 text-sm font-semibold">
              {formatCurrency(order.totalAmount ?? 0)}
            </p>
            <Link
              href={`/admin/orders/${order.id}`}
              className="mt-3 inline-block text-sm font-medium text-primary"
            >
              View details →
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
