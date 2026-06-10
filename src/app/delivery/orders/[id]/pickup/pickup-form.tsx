"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

type RateCard = {
  id: string;
  itemName: string;
  serviceType: string;
  rate: string;
};

function mapApiItem(item: {
  id: string;
  rateCardId: string | null;
  itemName: string;
  serviceType: string;
  quantity: number;
  rate: string;
  amount: string;
}): LineItem {
  return {
    id: item.id,
    rateCardId: item.rateCardId ?? "",
    itemName: item.itemName,
    serviceType: item.serviceType,
    quantity: item.quantity,
    rate: parseFloat(item.rate),
    amount: parseFloat(item.amount),
  };
}

type LineItem = {
  id?: string;
  rateCardId: string;
  itemName: string;
  serviceType: string;
  quantity: number;
  rate: number;
  amount: number;
};

export function PickupForm({
  orderId,
  rateCards,
  initialItems,
  initialDeliveryCharge,
  initialDiscount,
  initialExpectedDelivery,
  initialNotes,
  customerName,
  customerPhone,
  pickupAddress,
}: {
  orderId: string;
  rateCards: RateCard[];
  initialItems: LineItem[];
  initialDeliveryCharge: number;
  initialDiscount: number;
  initialExpectedDelivery: string;
  initialNotes: string;
  customerName: string;
  customerPhone: string;
  pickupAddress: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<LineItem[]>(initialItems);
  const [selectedRateCard, setSelectedRateCard] = useState("");
  const [deliveryCharge, setDeliveryCharge] = useState(initialDeliveryCharge);
  const [discount, setDiscount] = useState(initialDiscount);
  const [expectedDelivery, setExpectedDelivery] = useState(
    initialExpectedDelivery,
  );
  const [notes, setNotes] = useState(initialNotes);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.amount, 0),
    [items],
  );
  const total = Math.max(0, subtotal + deliveryCharge - discount);

  async function persistOrderFields() {
    await fetch(`/api/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deliveryCharge,
        discount,
        expectedDeliveryDate: expectedDelivery || null,
        notes: notes || null,
      }),
    });
    await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PICKUP_STARTED" }),
    });
  }

  async function addItem() {
    if (!selectedRateCard) return;
    setLoading(true);
    setError("");
    const response = await fetch(`/api/orders/${orderId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rateCardId: selectedRateCard, quantity: 1 }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Failed to add item");
      return;
    }
    setItems((prev) => [...prev, mapApiItem(data.item)]);
    setSelectedRateCard("");
  }

  async function updateQuantity(item: LineItem, quantity: number) {
    if (quantity < 1) return;
    const response = await fetch(`/api/orders/${orderId}/items/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const data = await response.json();
    if (!response.ok) return;
    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? mapApiItem(data.item) : row)),
    );
  }

  async function removeItem(item: LineItem) {
    await fetch(`/api/orders/${orderId}/items/${item.id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((row) => row.id !== item.id));
  }

  async function generateInvoice() {
    if (items.length === 0) {
      setError("Add at least one item");
      return;
    }
    if (!customerPhone) {
      setError("Customer phone is required for WhatsApp sharing");
      return;
    }
    if (!expectedDelivery) {
      setError("Expected delivery date is recommended");
    }
    if (!confirm("Generate invoice for this pickup?")) return;

    setLoading(true);
    setError("");
    await persistOrderFields();
    const response = await fetch(`/api/orders/${orderId}/generate-invoice`, {
      method: "POST",
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Failed to generate invoice");
      return;
    }
    router.push(`/delivery/orders/${orderId}/invoice`);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-1">
        <p className="font-semibold">{customerName}</p>
        <p className="text-sm text-muted">{customerPhone}</p>
        <p className="text-sm">{pickupAddress}</p>
      </Card>

      <Card className="space-y-3">
        <p className="font-semibold">Items</p>
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 border-b border-border pb-3"
          >
            <div>
              <p className="font-medium">{item.itemName}</p>
              <p className="text-xs text-muted">{item.serviceType}</p>
              <p className="text-xs text-muted">
                Rate: {formatCurrency(item.rate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => updateQuantity(item, item.quantity - 1)}
                disabled={item.quantity <= 1}
              >
                −
              </Button>
              <span className="min-w-6 text-center font-semibold">
                {item.quantity}
              </span>
              <Button
                type="button"
                variant="secondary"
                onClick={() => updateQuantity(item, item.quantity + 1)}
              >
                +
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => removeItem(item)}
              >
                Remove
              </Button>
            </div>
            <p className="font-semibold">{formatCurrency(item.amount)}</p>
          </div>
        ))}

        <div className="flex gap-2">
          <select
            className="min-h-11 flex-1 rounded-xl border border-border bg-card px-3 text-sm"
            value={selectedRateCard}
            onChange={(e) => setSelectedRateCard(e.target.value)}
          >
            <option value="">Select item & service</option>
            {rateCards.map((card) => (
              <option key={card.id} value={card.id}>
                {card.itemName} — {card.serviceType} ({formatCurrency(card.rate)})
              </option>
            ))}
          </select>
          <Button type="button" onClick={addItem} disabled={!selectedRateCard || loading}>
            Add
          </Button>
        </div>
      </Card>

      <Card className="space-y-3">
        <Input
          label="Delivery charge (₹)"
          type="number"
          min={0}
          value={deliveryCharge}
          onChange={(e) => setDeliveryCharge(Number(e.target.value) || 0)}
        />
        <Input
          label="Discount (₹)"
          type="number"
          min={0}
          value={discount}
          onChange={(e) => setDiscount(Number(e.target.value) || 0)}
        />
        <Input
          label="Expected delivery date"
          type="date"
          value={expectedDelivery}
          onChange={(e) => setExpectedDelivery(e.target.value)}
        />
        <Input
          label="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Card>

      <Card>
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold text-primary">
          <span>Total payable</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </Card>

      {error ? <p className="text-sm text-error">{error}</p> : null}

      <Button
        fullWidth
        disabled={items.length === 0 || loading}
        onClick={generateInvoice}
      >
        Generate Invoice
      </Button>
    </div>
  );
}
