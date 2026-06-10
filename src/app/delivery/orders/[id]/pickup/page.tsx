import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { PickupForm } from "./pickup-form";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { rateCards } from "@/lib/db/schema";
import { getOrderDetail, requireOrderAccess } from "@/lib/services/orders";
import { parseAmount } from "@/lib/pricing";

export default async function PickupEntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const db = getDb();
  const access = await requireOrderAccess(db, session, id);
  if (access.error) notFound();

  const detail = await getOrderDetail(db, id);
  if (!detail || !detail.customer) notFound();

  const cards = await db
    .select()
    .from(rateCards)
    .where(eq(rateCards.isActive, true));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Pickup entry</h1>
      <p className="text-sm text-muted">{detail.orderNumber}</p>
      <PickupForm
        orderId={id}
        rateCards={cards.map((c) => ({
          id: c.id,
          itemName: c.itemName,
          serviceType: c.serviceType,
          rate: String(c.rate),
        }))}
        initialItems={detail.items.map((item) => ({
          id: item.id,
          rateCardId: item.rateCardId ?? "",
          itemName: item.itemName,
          serviceType: item.serviceType,
          quantity: item.quantity,
          rate: parseAmount(item.rate),
          amount: parseAmount(item.amount),
        }))}
        initialDeliveryCharge={parseAmount(detail.deliveryCharge)}
        initialDiscount={parseAmount(detail.discount)}
        initialExpectedDelivery={detail.expectedDeliveryDate ?? ""}
        initialNotes={detail.notes ?? ""}
        customerName={detail.customer.name}
        customerPhone={detail.customer.phone}
        pickupAddress={detail.pickupAddress}
      />
    </div>
  );
}
