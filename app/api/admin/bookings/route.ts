import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-session";
import { sendBookingStatusUpdateEmail } from "@/lib/booking-emails";
import { db } from "@/lib/firebase-admin";
import { createInvoiceForBooking } from "@/lib/invoices";

export const runtime = "nodejs";

const allowedStatuses = ["paid", "confirmed", "scheduled", "in_progress", "completed", "cancelled", "pending_payment"];

function isAuthorized(request: NextRequest) {
  return isValidAdminSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

function cleanString(value: unknown, maxLength = 120) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isDateText(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function baseUrlFromRequest(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const proto = request.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";
  return process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl.replace(/^https?:\/\//, "")}` : host ? `${proto}://${host}` : "");
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    status?: unknown;
    bookingDate?: unknown;
    bookingTime?: unknown;
    vehicleId?: unknown;
    vehicleName?: unknown;
    vehicleRegistration?: unknown;
    generateInvoice?: unknown;
    notifyCustomer?: unknown;
  } | null;
  const id = cleanString(body?.id, 160);

  if (!id) {
    return NextResponse.json({ error: "Booking ID is required." }, { status: 400 });
  }

  const update: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  };
  const status = cleanString(body?.status, 40);
  const bookingDate = cleanString(body?.bookingDate, 20);
  const bookingTime = cleanString(body?.bookingTime, 40);
  const vehicleId = cleanString(body?.vehicleId, 160);
  const vehicleName = cleanString(body?.vehicleName, 160);
  const vehicleRegistration = cleanString(body?.vehicleRegistration, 80);

  let previousBookingData: Record<string, unknown> | null = null;
  let previousStatus = "";

  if (status) {
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
    }
    update.status = status;

    if (body?.notifyCustomer === true) {
      const snapshot = await db.collection("funnelBookings").doc(id).get();

      if (!snapshot.exists) {
        return NextResponse.json({ error: "Booking not found." }, { status: 404 });
      }

      previousBookingData = snapshot.data() || {};
      previousStatus = cleanString(previousBookingData.status, 40);
    }
  }

  if (bookingDate || bookingTime || vehicleId || vehicleName) {
    if (!bookingDate || !isDateText(bookingDate)) {
      return NextResponse.json({ error: "A valid booking date is required." }, { status: 400 });
    }
    if (!bookingTime) {
      return NextResponse.json({ error: "A booking time is required." }, { status: 400 });
    }

    update.bookingDate = bookingDate;
    update.bookingTime = bookingTime;
    update["quote.date"] = bookingDate;
    update["quote.time"] = bookingTime;
    update.vehicleId = vehicleId || null;
    update.vehicle = vehicleName
      ? {
          id: vehicleId || "",
          name: vehicleName,
          registration: vehicleRegistration,
        }
      : null;
  }

  if (body?.generateInvoice === true) {
    const snapshot = await db.collection("funnelBookings").doc(id).get();

    if (!snapshot.exists) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const invoice = await createInvoiceForBooking(id, snapshot.data() || {});
    update.invoiceId = invoice.id || id;
    update.invoiceNumber = invoice.invoiceNumber || null;
  }

  await db.collection("funnelBookings").doc(id).set(update, { merge: true });

  let statusEmailStatus = "";
  let statusEmailId: string | null = null;

  if (status && body?.notifyCustomer === true && previousBookingData) {
    const customer = (previousBookingData.customer || {}) as { fullName?: string; email?: string; phone?: string };
    const quote = (previousBookingData.quote || {}) as { moveType?: string; moveSize?: string; moveDetail?: string; date?: string; time?: string; total?: number };
    const route = (previousBookingData.route || {}) as { from?: string; to?: string };

    try {
      statusEmailId = await sendBookingStatusUpdateEmail({
        bookingId: id,
        invoiceId: cleanString(update.invoiceId || previousBookingData.invoiceId, 160),
        invoiceNumber: cleanString(update.invoiceNumber || previousBookingData.invoiceNumber, 80),
        customer,
        quote: {
          ...quote,
          date: cleanString(update.bookingDate || quote.date, 20),
          time: cleanString(update.bookingTime || quote.time, 40),
        },
        route,
        status,
        previousStatus,
        baseUrl: baseUrlFromRequest(request),
      });
      statusEmailStatus = "sent";
    } catch (error) {
      console.error("Booking status update email failed:", error);
      statusEmailStatus = "failed";
    }

    await db.collection("funnelBookings").doc(id).set(
      {
        lastStatusEmailId: statusEmailId,
        lastStatusEmailStatus: statusEmailStatus,
        lastStatusEmailSentAt: statusEmailStatus === "sent" ? FieldValue.serverTimestamp() : null,
        lastStatusEmailStatusValue: status,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  return NextResponse.json({ ok: true, invoiceId: update.invoiceId || null, invoiceNumber: update.invoiceNumber || null, statusEmailStatus });
}
