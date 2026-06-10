import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { getDb } from "@/lib/db/client";
import { listOrders } from "@/lib/services/orders";
import { formatDateTime } from "@/lib/utils";

export default async function DeliveryHomePage() {
  const session = await import("@/lib/auth/session").then((m) => m.getSession());
  const orders = await listOrders(
    getDb(),
    { status: undefined },
    { assignedToUserId: session.userId },
  );

  const active = orders.filter((o) =>
    ["PICKUP_PENDING", "PICKUP_STARTED"].includes(o.status),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My pickups</h1>
          <p className="text-sm text-muted">{active.length} assigned</p>
        </div>
        <Link href="/delivery/new">
          <Button>New walk-in</Button>
        </Link>
      </div>

      {active.length === 0 ? (
        <Card className="space-y-3">
          <p className="text-sm text-muted">No assigned pickups right now.</p>
          <Link href="/delivery/new">
            <Button fullWidth>Create walk-in pickup</Button>
          </Link>
        </Card>
      ) : (
        active.map((order) => (
          <Card key={order.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{order.customerName}</p>
                <p className="text-sm text-muted">{order.customerPhone}</p>
              </div>
              <Badge>
                {ORDER_STATUS_LABELS[
                  order.status as keyof typeof ORDER_STATUS_LABELS
                ] ?? order.status}
              </Badge>
            </div>
            <p className="text-sm">{order.pickupAddress}</p>
            <p className="text-xs text-muted">
              Pickup: {formatDateTime(order.pickupScheduledAt)}
            </p>
            <Link href={`/delivery/orders/${order.id}/pickup`}>
              <Button fullWidth>Start Pickup</Button>
            </Link>
          </Card>
        ))
      )}
    </div>
  );
}
