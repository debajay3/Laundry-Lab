import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { parseAmount } from "@/lib/pricing";

function startOfTodayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function endOfTodayIso() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export const emptyDashboardStats = {
  todayPickups: 0,
  pickedUpToday: 0,
  pendingDeliveries: 0,
  todayRevenue: 0,
  unpaidInvoices: 0,
};

export async function getDashboardStats(db: Database) {
  const from = startOfTodayIso();
  const to = endOfTodayIso();

  const orderResult = await db.execute<{
    today_pickups: string;
    picked_up_today: string;
    pending_deliveries: string;
    unpaid_invoices: string;
  }>(sql`
    SELECT
      COUNT(*) FILTER (
        WHERE pickup_scheduled_at >= ${from}::timestamptz
          AND pickup_scheduled_at <= ${to}::timestamptz
          AND status = 'PICKUP_PENDING'
      )::text AS today_pickups,
      COUNT(*) FILTER (
        WHERE pickup_completed_at >= ${from}::timestamptz
          AND pickup_completed_at <= ${to}::timestamptz
          AND status = 'PICKED_UP'
      )::text AS picked_up_today,
      COUNT(*) FILTER (
        WHERE status IN ('IN_PROCESS', 'READY_FOR_DELIVERY', 'OUT_FOR_DELIVERY')
      )::text AS pending_deliveries,
      COUNT(*) FILTER (
        WHERE payment_status IN ('UNPAID', 'PAY_ON_DELIVERY', 'PARTIALLY_PAID')
      )::text AS unpaid_invoices
    FROM orders
  `);

  const revenueResult = await db.execute<{ today_revenue: string }>(sql`
    SELECT COALESCE(SUM(o.total_amount), 0)::text AS today_revenue
    FROM orders o
    INNER JOIN invoices i ON i.order_id = o.id
    WHERE i.created_at >= ${from}::timestamptz AND i.created_at <= ${to}::timestamptz
  `);

  const row = orderResult[0];
  const revenueRow = revenueResult[0];

  return {
    todayPickups: Number(row?.today_pickups ?? 0),
    pickedUpToday: Number(row?.picked_up_today ?? 0),
    pendingDeliveries: Number(row?.pending_deliveries ?? 0),
    todayRevenue: parseAmount(revenueRow?.today_revenue ?? 0),
    unpaidInvoices: Number(row?.unpaid_invoices ?? 0),
  };
}
