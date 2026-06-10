"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  lastOrderAt: string | null;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/customers");
    const data = await res.json();
    setCustomers(data.customers ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function removeCustomer(customer: Customer) {
    if (
      !confirm(
        `Remove ${customer.name}? This cannot be undone. Customers with orders cannot be removed.`,
      )
    ) {
      return;
    }
    setError("");
    const res = await fetch(`/api/customers/${customer.id}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Failed to remove customer");
      return;
    }
    load();
  }

  async function createCustomer(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create customer");
      return;
    }
    setForm({ name: "", phone: "", address: "" });
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "Add customer"}
        </Button>
      </div>

      {showForm ? (
        <Card>
          <form className="space-y-3" onSubmit={createCustomer}>
            <Input
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
            {error ? <p className="text-sm text-error">{error}</p> : null}
            <Button type="submit">Save customer</Button>
          </form>
        </Card>
      ) : null}

      <div className="space-y-3">
        {customers.map((customer) => (
          <Card key={customer.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{customer.name}</p>
              <p className="text-sm text-muted">{customer.phone}</p>
              <p className="text-sm">{customer.address}</p>
              <p className="text-xs text-muted">
                {customer.totalOrders} orders
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/admin/orders/new?customerId=${customer.id}`}>
                <Button variant="secondary">Create pickup order</Button>
              </Link>
              <Button
                type="button"
                variant="danger"
                onClick={() => removeCustomer(customer)}
              >
                Remove
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
