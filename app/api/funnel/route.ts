import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { sendQuoteEmail } from "@/lib/booking-emails";
import { sanitizePhoneInput } from "@/lib/customer-input";
import { db } from "@/lib/firebase-admin";
import { baseUrlFromRequest, finalizePaidBookingFromPayload, persistFunnelProgress } from "@/lib/paid-booking-finalizer";

export const runtime = "nodejs";

type FunnelPayload = {
  type?: unknown;
  currentStep?: unknown;
  currentStepNumber?: unknown;
  furthestStep?: unknown;
  furthestStepNumber?: unknown;
  customer?: {
    fullName?: unknown;
    phone?: unknown;
    email?: unknown;
  };
  quote?: Record<string, unknown>;
  payment?: Record<string, unknown> | null;
  route?: Record<string, unknown>;
  vehicle?: {
    id?: unknown;
    name?: unknown;
    registration?: unknown;
  } | null;
  sessionId?: unknown;
};

function cleanString(value: unknown, maxLength = 160) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function cleanEmail(value: unknown) {
  return cleanString(value, 180).toLowerCase();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as FunnelPayload;
    const type = cleanString(body.type, 40);
    const fullName = cleanString(body.customer?.fullName, 120);
    const phone = sanitizePhoneInput("+27", cleanString(body.customer?.phone, 60));
    const email = cleanEmail(body.customer?.email);
    const sessionId = cleanString(body.sessionId, 120);
    const bookingDate = cleanString(body.quote?.date, 20);
    const bookingTime = cleanString(body.quote?.time, 40);
    const vehicleId = cleanString(body.vehicle?.id, 120);
    const currentStep = cleanString(body.currentStep, 80);
    const furthestStep = cleanString(body.furthestStep, 80);
    const currentStepNumber = cleanNumber(body.currentStepNumber);
    const furthestStepNumber = cleanNumber(body.furthestStepNumber);
    const paymentStatus = cleanString(body.payment?.status, 60);
    const isPaidBooking = type === "booking" && paymentStatus === "paid";
    const now = FieldValue.serverTimestamp();

    if (!["progress", "quote", "booking", "quote-email"].includes(type)) {
      return NextResponse.json({ error: "Unknown funnel event." }, { status: 400 });
    }

    if (type !== "progress" && (!fullName || !phone || !email || !isValidEmail(email))) {
      return NextResponse.json({ error: "Please complete your name, phone, and email." }, { status: 400 });
    }

    const progressContext = await persistFunnelProgress(body, request, isPaidBooking ? "paid" : type === "booking" ? "pending_payment" : type === "quote-email" ? "quote_emailed" : type === "quote" ? "quote_ready" : "in_progress");

    if (type === "progress") {
      return NextResponse.json({ ok: true, id: sessionId || null });
    }

    if (isPaidBooking) {
      const booking = await finalizePaidBookingFromPayload(body, request);
      return NextResponse.json({ ok: true, id: booking.id, alreadyFinalized: booking.alreadyFinalized || false });
    }

    const collectionName = type === "booking" ? "funnelBookings" : "funnelQuotes";
    const docRef = await db.collection(collectionName).add({
      customerId: progressContext.customerRef?.id || null,
      customer: { fullName, phone, email },
      quote: body.quote || {},
      payment: body.payment || null,
      route: body.route || {},
      vehicle: body.vehicle || null,
      vehicleId: vehicleId || null,
      bookingDate: bookingDate || null,
      bookingTime: bookingTime || null,
      sessionId,
      status: isPaidBooking ? "paid" : type === "booking" ? "pending_payment" : type === "quote-email" ? "emailed" : "started",
      source: "website-funnel",
      createdAt: now,
      updatedAt: now,
      userAgent: request.headers.get("user-agent") || null,
    });

    if (type === "quote-email") {
      let emailStatus = "not_configured";
      let emailId: string | null = null;

      try {
        emailId = await sendQuoteEmail({
          bookingId: docRef.id,
          customer: { fullName, phone, email },
          quote: body.quote || {},
          route: body.route || {},
          baseUrl: baseUrlFromRequest(request),
        });
        emailStatus = "sent";
      } catch (error) {
        console.error("Quote email failed:", error);
        emailStatus = "failed";
      }

      await docRef.set(
        {
          quoteEmailId: emailId,
          quoteEmailStatus: emailStatus,
          quoteEmailSentAt: emailStatus === "sent" ? FieldValue.serverTimestamp() : null,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    }

    return NextResponse.json({ ok: true, id: docRef.id });
  } catch (error) {
    console.error("Funnel persistence failed:", error);
    return NextResponse.json({ error: "Could not save this quote. Please try again." }, { status: 500 });
  }
}
