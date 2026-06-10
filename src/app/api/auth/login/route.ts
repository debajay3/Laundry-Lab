import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    const db = getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.data.email.toLowerCase()))
      .limit(1);

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const session = await getSession();
    session.userId = user.id;
    session.email = user.email;
    session.name = user.name;
    session.role = user.role as "ADMIN" | "DELIVERY";
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    if (error instanceof Error && error.message === "DATABASE_URL is not set") {
      return NextResponse.json(
        {
          error:
            "Database not configured. Add DATABASE_URL to .env.local, then run npm run db:setup.",
        },
        { status: 503 },
      );
    }

    const cause = error instanceof Error && "cause" in error ? error.cause : null;
    const code =
      cause && typeof cause === "object" && "code" in cause
        ? String((cause as { code?: string }).code)
        : "";

    if (code === "EHOSTUNREACH") {
      return NextResponse.json(
        {
          error:
            "Cannot reach the database (IPv6). In Supabase use the Session pooler URI in DATABASE_URL, save .env.local, run npm run db:setup, then restart npm run dev.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Database connection failed. Check DATABASE_URL and run npm run db:setup." },
      { status: 500 },
    );
  }
}
