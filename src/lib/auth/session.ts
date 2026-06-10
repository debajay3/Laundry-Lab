import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import type { UserRole } from "@/lib/constants";

export interface SessionData {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  isLoggedIn: boolean;
}

export const defaultSession: SessionData = {
  userId: "",
  email: "",
  name: "",
  role: "ADMIN",
  isLoggedIn: false,
};

export function getSessionOptions(): SessionOptions {
  const secret =
    process.env.SESSION_SECRET ??
    "dev-only-session-secret-change-in-production-32chars";

  return {
    password: secret,
    cookieName: "laundry-lab-session",
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getSession() {
  const session = await getIronSession<SessionData>(
    await cookies(),
    getSessionOptions(),
  );
  return session;
}
