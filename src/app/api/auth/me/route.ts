import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  return NextResponse.json({
    user: {
      id: auth.session.userId,
      name: auth.session.name,
      email: auth.session.email,
      role: auth.session.role,
    },
  });
}
