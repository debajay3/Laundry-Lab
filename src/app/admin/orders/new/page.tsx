"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Customer = { id: string; name: string; phone: string; address: string };
type DeliveryUser = { id: string; name: string; email: string };

function CreateOrderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCustomer = searchParams.get("customerId") ?? "";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deliveryUsers, setDeliveryUsers] = useState<DeliveryUser[]>([]);
  const [form, setForm] = useState({
    customerId: preselectedCustomer,
    pickupAddress: "",
    pickupScheduledAt: "",
    assignedDeliveryUserId: "",
    notes: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [customersRes, usersRes] = await Promise.all([
        fetch("/api/customers"),
        fetch("/api/users?activeOnly=true"),
      ]);
      const customersData = await customersRes.json();
      const usersData = await usersRes.json();
      setCustomers(customersData.customers ?? []);
      setDeliveryUsers(usersData.users ?? []);

      if (preselectedCustomer) {
        const customer = (customersData.customers ?? []).find(
          (c: Customer) => c.id === preselectedCustomer,
        );
        if (customer) {
          setForm((prev) => ({
            ...prev,
            customerId: customer.id,
            pickupAddress: customer.address,
          }));
        }
      }
    }
    load();
  }, [preselectedCustomer]);

  function onCustomerChange(customerId: string) {
    const customer = customers.find((c) => c.id === customerId);
    setForm((prev) => ({
      ...prev,
      customerId,
      pickupAddress: customer?.address ?? prev.pickupAddress,
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: form.customerId,
        pickupAddress: form.pickupAddress,
        pickupScheduledAt: form.pickupScheduledAt
          ? new Date(form.pickupScheduledAt).toISOString()
          : null,
        assignedDeliveryUserId: form.assignedDeliveryUserId || null,
        notes: form.notes || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create order");
      return;
    }
    router.push(`/admin/orders/${data.order.id}`);
    router.refresh();
  }

  return (
    <Card>
      <form className="space-y-3" onSubmit={submit}>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Customer</span>
          <select
            className="w-full min-h-11 rounded-xl border border-border bg-card px-3 text-sm"
            value={form.customerId}
            onChange={(e) => onCustomerChange(e.target.value)}
            required
          >
            <option value="">Select customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name} — {customer.phone}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Pickup address"
          value={form.pickupAddress}
          onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
          required
        />
        <Input
          label="Pickup date & time"
          type="datetime-local"
          value={form.pickupScheduledAt}
          onChange={(e) =>
            setForm({ ...form, pickupScheduledAt: e.target.value })
          }
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Delivery person</span>
          <select
            className="w-full min-h-11 rounded-xl border border-border bg-card px-3 text-sm"
            value={form.assignedDeliveryUserId}
            onChange={(e) =>
              setForm({ ...form, assignedDeliveryUserId: e.target.value })
            }
          >
            <option value="">Unassigned</option>
            {deliveryUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Notes"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        {error ? <p className="text-sm text-error">{error}</p> : null}
        <Button type="submit">Create pickup order</Button>
      </form>
    </Card>
  );
}

export default function NewOrderPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Create pickup order</h1>
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <CreateOrderForm />
      </Suspense>
    </div>
  );
}
