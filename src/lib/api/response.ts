import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export function zodErrorResponse(error: ZodError) {
  return NextResponse.json(
    { error: "Validation failed", details: error.flatten() },
    { status: 400 },
  );
}

export async function parseJsonBody<T>(request: Request) {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
