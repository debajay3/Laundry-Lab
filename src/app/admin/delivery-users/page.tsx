"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
};

export default function DeliveryUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "Delivery@123",
  });
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(data.users ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function removeUser(user: User) {
    if (
      !confirm(
        `Remove ${user.name}? They will no longer appear in pickup assignments.`,
      )
    ) {
      return;
    }
    setError("");
    const res = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Failed to remove delivery staff");
      return;
    }
    load();
  }

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create user");
      return;
    }
    setForm({ name: "", email: "", phone: "", password: "Delivery@123" });
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Delivery staff</h1>

      <Card>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={createUser}>
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {error ? <p className="text-sm text-error sm:col-span-2">{error}</p> : null}
          <Button type="submit">Add delivery user</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {users
          .filter((user) => user.isActive)
          .map((user) => (
            <Card
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted">{user.email}</p>
                {user.phone ? (
                  <p className="text-sm text-muted">{user.phone}</p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="danger"
                onClick={() => removeUser(user)}
              >
                Remove
              </Button>
            </Card>
          ))}
      </div>
    </div>
  );
}
