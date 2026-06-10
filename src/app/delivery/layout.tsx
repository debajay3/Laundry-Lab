import { redirect } from "next/navigation";
import { DeliveryShell } from "@/components/layout/delivery-shell";
import { getSession } from "@/lib/auth/session";

export default async function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session.isLoggedIn || session.role !== "DELIVERY") {
    redirect("/login");
  }

  return <DeliveryShell userName={session.name}>{children}</DeliveryShell>;
}
