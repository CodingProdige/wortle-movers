import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/firebase-admin";
import { buildInvoicePdfBuffer } from "@/lib/invoices";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: RouteContext<"/api/invoices/[id]">) {
  const { id } = await context.params;
  const snapshot = await db.collection("invoices").doc(id).get();

  if (!snapshot.exists) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const invoice: Record<string, any> & { id: string; invoiceNumber?: string } = { id: snapshot.id, ...(snapshot.data() as Record<string, any>) };
  const download = new URL(request.url).searchParams.get("download") === "1";
  const pdf = await buildInvoicePdfBuffer(invoice);
  const fileName = `${invoice.invoiceNumber || id}.pdf`;

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
