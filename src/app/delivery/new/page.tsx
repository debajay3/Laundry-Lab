"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
};

export default function NewWalkInPickupPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState<Customer[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    pickupAddress: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (search.length < 2) {
      setMatches([]);
      return;
    }
    const timer = setTimeout(async () => {
      const res = await fetch(
        `/api/delivery/customers?search=${encodeURIComponent(search)}`,
      );
      const data = await res.json();
      setMatches(data.customers ?? []);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  function selectCustomer(customer: Customer) {
    setSelectedId(customer.id);
    setForm({
      customerName: customer.name,
      customerPhone: customer.phone,
      customerAddress: customer.address,
      pickupAddress: customer.address,
      notes: "",
    });
    setSearch("");
    setMatches([]);
  }

  function clearSelection() {
    setSelectedId("");
    setForm({
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      pickupAddress: "",
      notes: "",
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const payload = selectedId
      ? {
          customerId: selectedId,
          pickupAddress: form.pickupAddress || form.customerAddress,
          notes: form.notes || null,
        }
      : {
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          customerAddress: form.customerAddress,
          pickupAddress: form.pickupAddress || form.customerAddress,
          notes: form.notes || null,
        };

    const res = await fetch("/api/delivery/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to create pickup");
      return;
    }

    router.push(`/delivery/orders/${data.order.id}/pickup`);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div>
        <Link href="/delivery" className="text-sm text-primary">
          ← Back to pickups
        </Link>
        <h1 className="mt-2 text-xl font-bold">New walk-in pickup</h1>
        <p className="text-sm text-muted">
          Create customer and order on the spot. Shows in admin immediately.
        </p>
      </div>

      <Card className="space-y-3">
        <p className="text-sm font-medium">Find existing customer</p>
        <Input
          placeholder="Search name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          disabled={!!selectedId}
        />
        {matches.length > 0 ? (
          <ul className="space-y-2">
            {matches.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-left text-sm hover:border-primary"
                  onClick={() => selectCustomer(c)}
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="block text-muted">{c.phone}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {selectedId ? (
          <Button type="button" variant="ghost" onClick={clearSelection}>
            Clear selection — enter new customer
          </Button>
        ) : null}
      </Card>

      <Card>
        <form className="space-y-3" onSubmit={submit}>
          <Input
            label="Customer name"
            value={form.customerName}
            onChange={(e) =>
              setForm({ ...form, customerName: e.target.value })
            }
            required={!selectedId}
            disabled={!!selectedId}
          />
          <Input
            label="Phone"
            type="tel"
            value={form.customerPhone}
            onChange={(e) =>
              setForm({ ...form, customerPhone: e.target.value })
            }
            required={!selectedId}
            disabled={!!selectedId}
          />
          <Input
            label="Address"
            value={form.customerAddress}
            onChange={(e) =>
              setForm({ ...form, customerAddress: e.target.value })
            }
            required={!selectedId}
            disabled={!!selectedId}
          />
          <Input
            label="Pickup address"
            value={form.pickupAddress}
            onChange={(e) =>
              setForm({ ...form, pickupAddress: e.target.value })
            }
            placeholder="Same as customer address if blank"
          />
          <Input
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Creating…" : "Create & start pickup"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
