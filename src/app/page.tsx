import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");
  redirect(session.role === "ADMIN" ? "/admin" : "/delivery");
}
