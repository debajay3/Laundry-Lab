"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SettingsForm = {
  businessName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  gstin: string;
  logoUrl: string;
  invoiceFooter: string;
};

const emptyForm: SettingsForm = {
  businessName: "",
  tagline: "",
  phone: "",
  whatsappNumber: "",
  address: "",
  gstin: "",
  logoUrl: "",
  invoiceFooter: "",
};

async function parseJsonResponse(res: Response) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/business-settings");
        const data = await parseJsonResponse(res);
        if (data === null) {
          setError("Unexpected server response.");
          return;
        }
        if (!res.ok) {
          setError(String(data.error ?? "Failed to load settings"));
          return;
        }
        if (data.settings && typeof data.settings === "object") {
          setForm({ ...emptyForm, ...(data.settings as SettingsForm) });
        }
      } catch {
        setError("Could not load settings.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/business-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await parseJsonResponse(res);
    if (data === null) {
      setError("Unexpected server response.");
      return;
    }
    if (!res.ok) {
      setError(String(data.error ?? "Failed to save settings"));
      return;
    }
    if (data.settings && typeof data.settings === "object") {
      setForm({ ...emptyForm, ...(data.settings as SettingsForm) });
    }
    setMessage("Settings saved.");
  }

  if (loading) {
    return <p className="text-sm text-muted">Loading settings…</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Business settings</h1>
      {error ? <p className="text-sm text-error">{error}</p> : null}
      <Card>
        <form className="space-y-3" onSubmit={save}>
          <Input
            label="Business name"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            required
          />
          <Input
            label="Tagline"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="WhatsApp number"
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm({ ...form, whatsappNumber: e.target.value })
            }
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Input
            label="GSTIN"
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value })}
          />
          <Input
            label="Logo URL"
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Invoice footer</span>
            <textarea
              className="w-full min-h-24 rounded-xl border border-border bg-card px-3 py-2 text-sm"
              value={form.invoiceFooter}
              onChange={(e) =>
                setForm({ ...form, invoiceFooter: e.target.value })
              }
            />
          </label>
          {message ? <p className="text-sm text-success">{message}</p> : null}
          <Button type="submit">Save settings</Button>
        </form>
      </Card>
    </div>
  );
}
