"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";

export function OrderActions({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();

  async function updateStatus(nextStatus: string) {
    await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    router.refresh();
  }

  async function updatePayment(next: string) {
    await fetch(`/api/orders/${orderId}/payment-status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus: next }),
    });
    router.refresh();
  }

  return (
    <Card className="space-y-3">
      <p className="font-semibold">Update status</p>
      <div className="flex flex-wrap gap-2">
        {ORDER_STATUSES.map((value) => (
          <Button
            key={value}
            type="button"
            variant={value === status ? "primary" : "secondary"}
            onClick={() => updateStatus(value)}
          >
            {value.replaceAll("_", " ")}
          </Button>
        ))}
      </div>

      <p className="font-semibold">Payment status</p>
      <div className="flex flex-wrap gap-2">
        {PAYMENT_STATUSES.map((value) => (
          <Button
            key={value}
            type="button"
            variant={value === paymentStatus ? "primary" : "secondary"}
            onClick={() => updatePayment(value)}
          >
            {value.replaceAll("_", " ")}
          </Button>
        ))}
      </div>
    </Card>
  );
}
