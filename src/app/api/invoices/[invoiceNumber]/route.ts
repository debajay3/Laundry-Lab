import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { getDb } from "@/lib/db/client";
import { getInvoiceByNumber } from "@/lib/services/invoices";

type RouteContext = { params: Promise<{ invoiceNumber: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { invoiceNumber } = await context.params;
  const db = getDb();
  const data = await getInvoiceByNumber(db, invoiceNumber);

  if (!data) return jsonError("Invoice not found", 404);

  return NextResponse.json(data);
}
