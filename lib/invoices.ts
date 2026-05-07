import { FieldValue } from "firebase-admin/firestore";
import PDFDocument from "pdfkit/js/pdfkit.standalone.js";
import * as fs from "node:fs";
import path from "node:path";

import { escapeHtml } from "@/lib/email";
import { db } from "@/lib/firebase-admin";

type BookingData = {
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
  quote?: {
    moveType?: string;
    moveSize?: string;
    moveDetail?: string;
    date?: string;
    time?: string;
    subtotal?: number;
    vat?: number;
    total?: number;
    breakdown?: {
      label?: string;
      detail?: string;
      amount?: number;
    }[];
    selectedOptions?: {
      extras?: string[];
    };
  };
  route?: {
    from?: string;
    to?: string;
    distanceText?: string;
  };
  payment?: {
    paymentIntentId?: string;
    mode?: string;
  } | null;
};

export function money(value?: number) {
  return typeof value === "number" ? `R${value.toLocaleString("en-ZA")}` : "R0";
}

export function formatInvoiceNumber(sequence: number) {
  return `WRT-${sequence}`;
}

async function nextInvoiceNumber() {
  const counterRef = db.collection("adminCounters").doc("invoices");
  const sequence = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(counterRef);
    const current = Number(snapshot.data()?.next || 1);
    transaction.set(counterRef, { next: current + 1, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return current;
  });

  return {
    sequence,
    invoiceNumber: formatInvoiceNumber(sequence),
  };
}

export async function createInvoiceForBooking(bookingId: string, booking: BookingData): Promise<Record<string, any> & { id: string; invoiceNumber?: string }> {
  const invoiceRef = db.collection("invoices").doc(bookingId);
  const snapshot = await invoiceRef.get();

  if (snapshot.exists) {
    return { id: invoiceRef.id, ...(snapshot.data() as Record<string, any>) };
  }

  const { sequence, invoiceNumber } = await nextInvoiceNumber();
  const subtotal = Number(booking.quote?.subtotal || 0);
  const vat = Number(booking.quote?.vat || 0);
  const total = Number(booking.quote?.total || subtotal + vat);
  const invoice = {
    bookingId,
    invoiceSequence: sequence,
    invoiceNumber,
    customer: booking.customer || {},
    quote: booking.quote || {},
    route: booking.route || {},
    payment: booking.payment || {},
    subtotal,
    vat,
    total,
    status: "paid",
    currency: "ZAR",
    issuedAt: FieldValue.serverTimestamp(),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await invoiceRef.set(invoice);
  return { id: invoiceRef.id, ...invoice };
}

export function buildInvoiceHtml(invoice: { id?: string } & Record<string, any>) {
  const customer = invoice.customer || {};
  const quote = invoice.quote || {};
  const route = invoice.route || {};
  const breakdown = Array.isArray(quote.breakdown) ? quote.breakdown : [];
  const rows = breakdown.length
    ? breakdown
    : [
        { label: quote.moveType || "Move", detail: quote.moveDetail || quote.moveSize || "", amount: invoice.subtotal || 0 },
        { label: "VAT", detail: "15%", amount: invoice.vat || 0 },
      ];

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(invoice.invoiceNumber || "Invoice")}</title>
    <style>
      body{font-family:Arial,sans-serif;color:#071226;margin:0;background:#f7f8fa}
      .page{max-width:820px;margin:32px auto;background:white;padding:40px;border:1px solid #e5e7eb}
      .top{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #ff7900;padding-bottom:24px}
      h1{margin:0;font-size:34px}.muted{color:#586174}.strong{font-weight:800}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:28px}
      table{width:100%;border-collapse:collapse;margin-top:28px}th,td{border-bottom:1px solid #eef0f3;padding:12px;text-align:left}th:last-child,td:last-child{text-align:right}
      .total{font-size:24px;color:#ff7900;font-weight:900}
      .box{background:#fff7ed;border:1px solid #f4d7b8;padding:16px;border-radius:10px}
      @media print{body{background:white}.page{margin:0;border:0;max-width:none}}
    </style>
  </head>
  <body>
    <main class="page">
      <section class="top">
        <div>
          <h1>Invoice</h1>
          <p class="muted strong">${escapeHtml(invoice.invoiceNumber || "")}</p>
        </div>
        <div style="text-align:right">
          <p class="strong">Wortel Movers</p>
          <p class="muted">Cape Town, South Africa</p>
          <p class="muted">hello@wortelmovers.com</p>
        </div>
      </section>
      <section class="grid">
        <div class="box">
          <p class="muted">Billed to</p>
          <p class="strong">${escapeHtml(customer.fullName || "Customer")}</p>
          <p>${escapeHtml(customer.email || "")}</p>
          <p>${escapeHtml(customer.phone || "")}</p>
        </div>
        <div class="box">
          <p class="muted">Booking</p>
          <p><span class="strong">Move:</span> ${escapeHtml(quote.moveType || "Move")}</p>
          <p><span class="strong">Date:</span> ${escapeHtml(quote.date || "")} ${escapeHtml(quote.time || "")}</p>
          <p><span class="strong">Route:</span> ${escapeHtml(route.from || "")} to ${escapeHtml(route.to || "")}</p>
        </div>
      </section>
      <table>
        <thead><tr><th>Description</th><th>Amount</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (item: any) =>
                `<tr><td><span class="strong">${escapeHtml(item.label || "Item")}</span>${item.detail ? `<br><span class="muted">${escapeHtml(item.detail)}</span>` : ""}</td><td>${money(Number(item.amount || 0))}</td></tr>`,
            )
            .join("")}
          <tr><td class="strong">Subtotal</td><td>${money(invoice.subtotal)}</td></tr>
          <tr><td class="strong">VAT</td><td>${money(invoice.vat)}</td></tr>
          <tr><td class="total">Total paid</td><td class="total">${money(invoice.total)}</td></tr>
        </tbody>
      </table>
      <p class="muted" style="margin-top:28px">Payment received via Stripe. Payment reference: ${escapeHtml(invoice.payment?.paymentIntentId || "")}</p>
    </main>
  </body>
</html>`;
}

function invoiceRows(invoice: { id?: string } & Record<string, any>) {
  const quote = invoice.quote || {};
  const breakdown = Array.isArray(quote.breakdown) ? quote.breakdown : [];

  return breakdown.length
    ? breakdown
    : [
        { label: quote.moveType || "Move", detail: quote.moveDetail || quote.moveSize || "", amount: invoice.subtotal || 0 },
        { label: "VAT", detail: "15%", amount: invoice.vat || 0 },
      ];
}

function pluralizeUnit(unit: string, quantity: number) {
  if (quantity === 1) return unit;
  if (unit.endsWith("s")) return unit;
  if (unit.endsWith("x")) return `${unit}es`;
  return `${unit}s`;
}

function quantityText(quantity: number, unitLabel: string) {
  return `${quantity} ${pluralizeUnit(unitLabel || "item", quantity)}`;
}

function extraRows(invoice: { id?: string } & Record<string, any>) {
  const selectedOptions = invoice.quote?.selectedOptions || {};
  const savedDetails = Array.isArray(selectedOptions.extraDetails) ? selectedOptions.extraDetails : [];

  return savedDetails
    .map((item: Record<string, any>) => {
      const title = String(item.title || "").trim();
      if (!title) return null;

      const quantity = Math.max(1, Number(item.quantity || 1));
      const unitLabel = String(item.unitLabel || (item.kind === "toggle" ? "add-on" : "item")).trim();
      const unitPrice = Number(item.unitPrice || 0);
      const amount = Number(item.total || quantity * unitPrice || 0);
      const detail =
        item.kind === "quantity"
          ? `${quantityText(quantity, unitLabel)} at ${money(unitPrice)} each`
          : String(item.subtitle || "Selected add-on");

      return {
        label: title,
        detail,
        amount,
      };
    })
    .filter(Boolean) as { label: string; detail: string; amount: number }[];
}

function businessInfo() {
  return {
    name: process.env.WORTEL_BUSINESS_NAME || "Wortel Movers",
    registration: process.env.WORTEL_BUSINESS_REGISTRATION || "Registration number to be added",
    vat: process.env.WORTEL_BUSINESS_VAT || "VAT number to be added",
    address: process.env.WORTEL_BUSINESS_ADDRESS || "Business address to be added",
    email: process.env.WORTEL_BUSINESS_EMAIL || "hello@wortelmovers.com",
    phone: process.env.WORTEL_BUSINESS_PHONE || "082 722 3783",
  };
}

function drawText(doc: PDFKit.PDFDocument, text: string, x: number, y: number, options: PDFKit.Mixins.TextOptions = {}) {
  doc.text(text || "", x, y, options);
}

function addInvoicePage(doc: PDFKit.PDFDocument, invoice: { id?: string } & Record<string, any>) {
  doc.addPage();
  doc.font("Helvetica").fontSize(8).fillColor("#6B7280");
  drawText(doc, invoice.invoiceNumber || invoice.id || "", 42, 28, { width: 220 });
  doc.moveTo(42, 44).lineTo(553, 44).strokeColor("#E5E7EB").lineWidth(1).stroke();
  return 64;
}

function ensureSpace(doc: PDFKit.PDFDocument, invoice: { id?: string } & Record<string, any>, y: number, requiredHeight: number) {
  if (y + requiredHeight <= 730) {
    return y;
  }

  return addInvoicePage(doc, invoice);
}

function cleanRows(invoice: { id?: string } & Record<string, any>) {
  return invoiceRows(invoice).filter((item: Record<string, any>) => {
    const label = String(item.label || "").toLowerCase();
    return label !== "vat" && label !== "extras";
  });
}

function drawDivider(doc: PDFKit.PDFDocument, y: number) {
  doc.moveTo(42, y).lineTo(553, y).strokeColor("#E5E7EB").lineWidth(1).stroke();
}

export async function buildInvoicePdfBuffer(invoice: { id?: string } & Record<string, any>) {
  const customer = invoice.customer || {};
  const quote = invoice.quote || {};
  const route = invoice.route || {};
  const rows = cleanRows(invoice);
  const extras = extraRows(invoice);
  const business = businessInfo();
  const logoPath = path.join(process.cwd(), "public/logo/clipped-logo.png");
  const logoBuffer = fs.readFileSync(logoPath);
  const logo = logoBuffer.buffer.slice(logoBuffer.byteOffset, logoBuffer.byteOffset + logoBuffer.byteLength);

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 42, bufferPages: true });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fillColor("#111827");
    doc.image(logo, 42, 38, { width: 112 });
    doc.font("Helvetica-Bold").fontSize(26);
    drawText(doc, "Invoice", 390, 42, { width: 160, align: "right" });
    doc.font("Helvetica").fontSize(9).fillColor("#4B5563");
    drawText(doc, invoice.invoiceNumber || invoice.id || "", 390, 75, { width: 160, align: "right" });
    drawText(doc, `Issued: ${new Date().toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" })}`, 390, 90, { width: 160, align: "right" });
    drawDivider(doc, 118);

    let y = 140;
    doc.font("Helvetica-Bold").fontSize(8).fillColor("#6B7280");
    drawText(doc, "FROM", 42, y);
    drawText(doc, "BILLED TO", 312, y);
    y += 16;

    doc.font("Helvetica-Bold").fontSize(11).fillColor("#111827");
    drawText(doc, business.name, 42, y, { width: 220 });
    drawText(doc, customer.fullName || "Customer", 312, y, { width: 220 });
    doc.font("Helvetica").fontSize(9).fillColor("#374151");
    drawText(doc, business.address, 42, y + 18, { width: 220 });
    drawText(doc, business.email, 42, y + 34, { width: 220 });
    drawText(doc, business.phone, 42, y + 50, { width: 220 });
    drawText(doc, business.registration, 42, y + 66, { width: 220 });
    drawText(doc, business.vat, 42, y + 82, { width: 220 });
    drawText(doc, customer.email || "", 312, y + 18, { width: 220 });
    drawText(doc, customer.phone || "", 312, y + 34, { width: 220 });

    y += 124;
    drawDivider(doc, y);
    y += 18;

    doc.font("Helvetica-Bold").fontSize(8).fillColor("#6B7280");
    drawText(doc, "BOOKING DETAILS", 42, y);
    y += 16;
    doc.font("Helvetica").fontSize(9).fillColor("#111827");
    drawText(doc, `Move: ${quote.moveType || "Move"}${quote.moveDetail ? ` - ${quote.moveDetail}` : ""}`, 42, y, { width: 220 });
    drawText(doc, `Date: ${[quote.date, quote.time].filter(Boolean).join(", ") || "Not specified"}`, 312, y, { width: 220 });
    y += 18;
    const routeText = [route.from, route.to].filter(Boolean).join(" to ");
    const routeHeight = doc.heightOfString(`Route: ${routeText || "Not specified"}`, { width: 510 });
    drawText(doc, `Route: ${routeText || "Not specified"}`, 42, y, { width: 510 });
    y += routeHeight + 22;

    drawDivider(doc, y);
    y += 22;
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#6B7280");
    drawText(doc, "DESCRIPTION", 42, y);
    drawText(doc, "AMOUNT", 450, y, { width: 100, align: "right" });
    y += 18;
    drawDivider(doc, y);
    y += 12;

    for (const item of rows) {
      const detail = String(item.detail || "").trim();
      doc.font("Helvetica-Bold").fontSize(10);
      const labelHeight = doc.heightOfString(String(item.label || "Item"), { width: 320 });
      doc.font("Helvetica").fontSize(8.5);
      const detailHeight = detail ? doc.heightOfString(detail, { width: 320 }) : 0;
      const rowHeight = Math.max(28, labelHeight + detailHeight + (detail ? 18 : 8));
      y = ensureSpace(doc, invoice, y, rowHeight + 12);
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#071226");
      drawText(doc, String(item.label || "Item"), 42, y, { width: 320 });
      doc.font("Helvetica-Bold").fontSize(10);
      drawText(doc, money(Number(item.amount || 0)), 450, y, { width: 100, align: "right" });

      if (detail) {
        doc.font("Helvetica").fontSize(8.5).fillColor("#586174");
        drawText(doc, detail, 42, y + labelHeight + 5, { width: 320 });
      }

      y += rowHeight;
      drawDivider(doc, y);
      y += 12;
    }

    if (extras.length > 0) {
      y = ensureSpace(doc, invoice, y, 54);
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#071226");
      drawText(doc, "Extras", 42, y, { width: 320 });
      drawText(doc, money(Number(quote.extrasTotal || extras.reduce((sum, item) => sum + item.amount, 0))), 450, y, { width: 100, align: "right" });
      y += 22;

      for (const extra of extras) {
        doc.font("Helvetica-Bold").fontSize(8.8);
        const labelHeight = doc.heightOfString(extra.label, { width: 285 });
        doc.font("Helvetica").fontSize(8);
        const detailHeight = doc.heightOfString(extra.detail, { width: 285 });
        const rowHeight = Math.max(28, labelHeight + detailHeight + 8);
        y = ensureSpace(doc, invoice, y, rowHeight + 10);

        doc.font("Helvetica-Bold").fontSize(8.8).fillColor("#111827");
        drawText(doc, extra.label, 58, y, { width: 285 });
        doc.font("Helvetica-Bold").fontSize(8.8);
        drawText(doc, money(extra.amount), 450, y, { width: 100, align: "right" });
        doc.font("Helvetica").fontSize(8).fillColor("#4B5563");
        drawText(doc, extra.detail, 58, y + labelHeight + 3, { width: 285 });
        y += rowHeight;
        doc.moveTo(58, y).lineTo(553, y).strokeColor("#EEF0F3").lineWidth(1).stroke();
        y += 9;
      }

      drawDivider(doc, y);
      y += 12;
    }

    y = ensureSpace(doc, invoice, y, 100);
    const totalsY = y + 4;
    const totals = [
      ["Subtotal", money(invoice.subtotal)],
      ["VAT", money(invoice.vat)],
      ["Total paid", money(invoice.total)],
    ];

    totals.forEach(([label, value], index) => {
      const rowY = totalsY + index * 24;
      const isTotal = label === "Total paid";
      doc.font("Helvetica-Bold").fontSize(isTotal ? 13 : 10).fillColor("#111827");
      drawText(doc, label, 340, rowY, { width: 100 });
      drawText(doc, value, 450, rowY, { width: 100, align: "right" });
    });

    doc.font("Helvetica").fontSize(8.5).fillColor("#586174");
    drawText(doc, `Payment received via Stripe. Payment reference: ${invoice.payment?.paymentIntentId || ""}`, 42, 770, { width: 510 });
    doc.end();
  });
}
