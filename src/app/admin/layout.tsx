import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/admin-shell";
import { getSession } from "@/lib/auth/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session.isLoggedIn || session.role !== "ADMIN") {
    redirect("/login");
  }

  return <AdminShell userName={session.name}>{children}</AdminShell>;
}
