import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/response";
import { getDb } from "@/lib/db/client";
import {
  generateInvoicePdfBuffer,
  InvoiceError,
} from "@/lib/services/invoices";

type RouteContext = { params: Promise<{ invoiceNumber: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { invoiceNumber } = await context.params;
  const db = getDb();

  try {
    const buffer = await generateInvoicePdfBuffer(db, invoiceNumber);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoiceNumber}.pdf"`,
      },
    });
  } catch (error) {
    if (error instanceof InvoiceError && error.code === "not_found") {
      return jsonError("Invoice not found", 404);
    }
    throw error;
  }
}
