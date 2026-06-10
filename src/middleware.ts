import { getIronSession } from "iron-session";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  defaultSession,
  getSessionOptions,
  type SessionData,
} from "@/lib/auth/session";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const session = await getIronSession<SessionData>(
    request,
    response,
    getSessionOptions(),
  );

  const { pathname } = request.nextUrl;
  const isLoggedIn = session.isLoggedIn;

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/delivery", request.url));
    }
  }

  if (pathname.startsWith("/delivery")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "DELIVERY") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (pathname === "/login" && isLoggedIn) {
    const dest = session.role === "ADMIN" ? "/admin" : "/delivery";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/delivery/:path*", "/login"],
};
