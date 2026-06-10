"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@laundrylab.local");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    let response: Response;
    try {
      response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      setLoading(false);
      setError("Could not reach the server. Is the dev server running?");
      return;
    }

    const text = await response.text();
    let data: { error?: string; user?: { role?: string } } = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        setLoading(false);
        setError("Unexpected server response. Check the terminal for errors.");
        return;
      }
    }

    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Login failed");
      return;
    }

    const role = data.user?.role as string | undefined;
    router.push(role === "DELIVERY" ? "/delivery" : "/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold text-primary">Laundry Lab</h1>
          <p className="text-sm text-muted">Pickup billing · sign in</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Signing in…" : "Login"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
