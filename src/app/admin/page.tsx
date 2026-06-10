import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDb } from "@/lib/db/client";
import {
  emptyDashboardStats,
  getDashboardStats,
} from "@/lib/services/dashboard";
import { formatCurrency } from "@/lib/utils";

export default async function AdminDashboardPage() {
  let stats = emptyDashboardStats;
  let statsError = false;

  try {
    stats = await getDashboardStats(getDb());
  } catch (error) {
    console.error("Dashboard stats:", error);
    statsError = true;
  }

  const cards = [
    { label: "Today's pickups", value: stats.todayPickups },
    { label: "Picked up today", value: stats.pickedUpToday },
    { label: "Pending deliveries", value: stats.pendingDeliveries },
    { label: "Today's revenue", value: formatCurrency(stats.todayRevenue) },
    { label: "Unpaid invoices", value: stats.unpaidInvoices },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted">Overview for today</p>
        {statsError ? (
          <p className="mt-2 text-sm text-warning">
            Could not load live stats (database busy). Restart{" "}
            <code className="text-xs">npm run dev</code> or try again in a moment.
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label}>
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 text-2xl font-bold">{card.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/orders/new">
          <Button>Create Pickup Order</Button>
        </Link>
        <Link href="/admin/rate-cards">
          <Button variant="secondary">Manage Rate Card</Button>
        </Link>
      </div>
    </div>
  );
}
