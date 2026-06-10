import { NextResponse } from "next/server";
import type { UserRole } from "@/lib/constants";
import { getSession } from "./session";

export async function requireAuth(roles?: UserRole[]) {
  const session = await getSession();

  if (!session.isLoggedIn || !session.userId) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  if (roles && !roles.includes(session.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { session };
}
