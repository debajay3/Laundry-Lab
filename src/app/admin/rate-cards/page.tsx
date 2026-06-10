"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SERVICE_TYPES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

type RateCard = {
  id: string;
  itemName: string;
  serviceType: string;
  rate: string;
  isActive: boolean;
};

export default function RateCardsPage() {
  const [cards, setCards] = useState<RateCard[]>([]);
  const [form, setForm] = useState({
    itemName: "",
    serviceType: SERVICE_TYPES[0],
    rate: "",
  });
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/rate-cards");
    const data = await res.json();
    setCards(data.rateCards ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createRate(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/rate-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemName: form.itemName,
        serviceType: form.serviceType,
        rate: Number(form.rate),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to save rate");
      return;
    }
    setForm({ itemName: "", serviceType: SERVICE_TYPES[0], rate: "" });
    load();
  }

  async function deactivate(id: string) {
    await fetch(`/api/rate-cards/${id}/deactivate`, { method: "PATCH" });
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Rate card</h1>

      <Card>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={createRate}>
          <Input
            label="Item"
            value={form.itemName}
            onChange={(e) => setForm({ ...form, itemName: e.target.value })}
            required
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Service</span>
            <select
              className="w-full min-h-11 rounded-xl border border-border bg-card px-3 text-sm"
              value={form.serviceType}
              onChange={(e) =>
                setForm({ ...form, serviceType: e.target.value as typeof form.serviceType })
              }
            >
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Rate (₹)"
            type="number"
            min={1}
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })}
            required
          />
          <div className="flex items-end">
            <Button type="submit">Add rate</Button>
          </div>
          {error ? <p className="text-sm text-error sm:col-span-2">{error}</p> : null}
        </form>
      </Card>

      <div className="space-y-2">
        {cards.map((card) => (
          <Card
            key={card.id}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <div>
              <p className="font-semibold">{card.itemName}</p>
              <p className="text-sm text-muted">{card.serviceType}</p>
            </div>
            <div className="flex items-center gap-2">
              <p className="font-bold">{formatCurrency(card.rate)}</p>
              <Badge tone={card.isActive ? "success" : "default"}>
                {card.isActive ? "Active" : "Inactive"}
              </Badge>
              {card.isActive ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => deactivate(card.id)}
                >
                  Deactivate
                </Button>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
