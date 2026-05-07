import { FieldValue } from "firebase-admin/firestore";
import { NextRequest } from "next/server";

import { sendBookingConfirmationEmail } from "@/lib/booking-emails";
import { sanitizePhoneInput } from "@/lib/customer-input";
import { defaultVehicles, Vehicle } from "@/lib/default-vehicles";
import { db } from "@/lib/firebase-admin";
import { createInvoiceForBooking } from "@/lib/invoices";

export type FunnelPayloadLike = {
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

function customerDocId(email: string) {
  return Buffer.from(email).toString("base64url");
}

export function baseUrlFromRequest(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const proto = request.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";
  return process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl.replace(/^https?:\/\//, "")}` : host ? `${proto}://${host}` : "");
}

async function loadVehicles() {
  const snapshot = await db.collection("vehicles").orderBy("name").get();
  return snapshot.empty ? defaultVehicles : (snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Vehicle[]);
}

function moveTypeId(value: unknown) {
  const text = cleanString(value, 120).toLowerCase();
  if (text.includes("office")) return "office";
  if (text.includes("small")) return "small";
  return "home";
}

function needsLargeHeavyVehicle(payload: FunnelPayloadLike) {
  const moveSize = cleanString(payload.quote?.moveSize, 160).toLowerCase();
  const moveDetail = cleanString(payload.quote?.moveDetail, 160).toLowerCase();
  const selectedOptions = (payload.quote?.selectedOptions || {}) as {
    officeEquipment?: unknown[];
    smallItems?: unknown[];
  };
  const officeEquipment = Array.isArray(selectedOptions.officeEquipment) ? selectedOptions.officeEquipment.map((item) => cleanString(item, 120).toLowerCase()) : [];
  const smallItems = Array.isArray(selectedOptions.smallItems) ? selectedOptions.smallItems.map((item) => cleanString(item, 120).toLowerCase()) : [];
  return [moveSize, moveDetail, ...officeEquipment, ...smallItems].some((item) => item.includes("large") || item.includes("heavy") || item.includes("3+"));
}

function vehicleEligible(vehicle: Vehicle, flowId: string, largeHeavy: boolean) {
  if (!vehicle.active) return false;
  const eligibleFlowIds = Array.isArray(vehicle.eligibleFlowIds)
    ? vehicle.eligibleFlowIds
    : [vehicle.eligibleHome ? "home" : "", vehicle.eligibleOffice ? "office" : "", vehicle.eligibleSmall ? "small" : ""].filter(Boolean);
  if (!eligibleFlowIds.includes(flowId)) return false;
  if (largeHeavy && !vehicle.eligibleLargeHeavy) return false;
  return true;
}

function bookingDateFromPayload(payload: FunnelPayloadLike) {
  return cleanString(payload.quote?.date, 20);
}

function resolveVehicleId(booking: { vehicleId?: string; vehicle?: { id?: string; name?: string; registration?: string } | null }, vehicles: Vehicle[]) {
  if (booking.vehicleId) return booking.vehicleId;
  if (booking.vehicle?.id) return booking.vehicle.id;

  const bookingName = cleanString(booking.vehicle?.name, 160).toLowerCase();
  const bookingRegistration = cleanString(booking.vehicle?.registration, 80).toLowerCase();

  return (
    vehicles.find((vehicle) => {
      const name = cleanString(vehicle.name, 160).toLowerCase();
      const registration = cleanString(vehicle.registration, 80).toLowerCase();
      return Boolean((bookingRegistration && registration === bookingRegistration) || (bookingName && name === bookingName));
    })?.id || ""
  );
}

async function assignVehicleIfMissing(payload: FunnelPayloadLike, paymentIntentId: string) {
  if (payload.vehicle?.id || payload.vehicle?.name || payload.vehicle?.registration) {
    return payload.vehicle;
  }

  const date = bookingDateFromPayload(payload);
  const flowId = moveTypeId(payload.quote?.moveType);
  const largeHeavy = needsLargeHeavyVehicle(payload);
  const vehicles = (await loadVehicles()).filter((vehicle) => vehicleEligible(vehicle, flowId, largeHeavy));
  const bookingsSnapshot = await db.collection("funnelBookings").get();
  const bookings = bookingsSnapshot.docs
    .filter((doc) => doc.id !== paymentIntentId)
    .map((doc) => doc.data() as { vehicleId?: string; vehicle?: { id?: string; name?: string; registration?: string } | null; status?: string; bookingDate?: string; quote?: { date?: string } })
    .filter((booking) => booking.status !== "cancelled" && (booking.bookingDate || booking.quote?.date || "") === date);

  const assignedVehicle = vehicles.find((vehicle) => {
    const bookedMoves = bookings.filter((booking) => resolveVehicleId(booking, vehicles) === vehicle.id).length;
    return bookedMoves < vehicle.maxMovesPerDay;
  });

  return assignedVehicle
    ? {
        id: assignedVehicle.id,
        name: assignedVehicle.name,
        registration: assignedVehicle.registration,
      }
    : null;
}

export async function persistFunnelProgress(payload: FunnelPayloadLike, request: NextRequest, status: string) {
  const fullName = cleanString(payload.customer?.fullName, 120);
  const phone = sanitizePhoneInput("+27", cleanString(payload.customer?.phone, 60));
  const email = cleanEmail(payload.customer?.email);
  const sessionId = cleanString(payload.sessionId, 120);
  const bookingDate = cleanString(payload.quote?.date, 20);
  const bookingTime = cleanString(payload.quote?.time, 40);
  const vehicleId = cleanString(payload.vehicle?.id, 120);
  const currentStep = cleanString(payload.currentStep, 80);
  const furthestStep = cleanString(payload.furthestStep, 80);
  const currentStepNumber = cleanNumber(payload.currentStepNumber);
  const furthestStepNumber = cleanNumber(payload.furthestStepNumber);
  const now = FieldValue.serverTimestamp();
  const customerRef = email && isValidEmail(email) ? db.collection("customers").doc(customerDocId(email)) : null;

  if (customerRef) {
    await customerRef.set(
      {
        fullName,
        phone,
        email,
        source: "website-funnel",
        updatedAt: now,
        createdAt: now,
      },
      { merge: true },
    );
  }

  if (!sessionId) {
    return { customerRef, fullName, phone, email, bookingDate, bookingTime, vehicleId };
  }

  await db.collection("funnelEnquiries").doc(sessionId).set(
    {
      customerId: customerRef?.id || null,
      customer: { fullName, phone, email },
      quote: payload.quote || {},
      route: payload.route || {},
      vehicle: payload.vehicle || null,
      vehicleId: vehicleId || null,
      bookingDate: bookingDate || null,
      bookingTime: bookingTime || null,
      currentStep: currentStep || null,
      currentStepNumber: currentStepNumber || null,
      furthestStep: furthestStep || currentStep || null,
      furthestStepNumber: furthestStepNumber || currentStepNumber || null,
      sessionId,
      payment: payload.payment || null,
      status,
      source: "website-funnel",
      updatedAt: now,
      createdAt: now,
      userAgent: request.headers.get("user-agent") || null,
    },
    { merge: true },
  );

  return { customerRef, fullName, phone, email, bookingDate, bookingTime, vehicleId };
}

export async function finalizePaidBookingFromPayload(payload: FunnelPayloadLike, request: NextRequest) {
  const payment = payload.payment || {};
  const paymentIntentId = cleanString(payment.paymentIntentId, 160);

  if (!paymentIntentId) {
    throw new Error("PaymentIntent id is required to finalize a paid booking.");
  }

  const assignedVehicle = await assignVehicleIfMissing(payload, paymentIntentId);
  const payloadToFinalize: FunnelPayloadLike = { ...payload, vehicle: assignedVehicle };
  const context = await persistFunnelProgress(payloadToFinalize, request, "paid");
  const bookingRef = db.collection("funnelBookings").doc(paymentIntentId);
  const now = FieldValue.serverTimestamp();
  const vehicle = payload.vehicle
    ? {
        id: context.vehicleId || cleanString(payload.vehicle.id, 120),
        name: cleanString(payload.vehicle.name, 160),
        registration: cleanString(payload.vehicle.registration, 80),
      }
    : null;

  try {
    await bookingRef.create({
      customerId: context.customerRef?.id || null,
      customer: { fullName: context.fullName, phone: context.phone, email: context.email },
      quote: payloadToFinalize.quote || {},
      payment,
      route: payloadToFinalize.route || {},
      vehicle,
      vehicleId: context.vehicleId || null,
      bookingDate: context.bookingDate || null,
      bookingTime: context.bookingTime || null,
      sessionId: cleanString(payloadToFinalize.sessionId, 120),
      status: "paid",
      source: "website-funnel",
      createdAt: now,
      updatedAt: now,
      userAgent: request.headers.get("user-agent") || null,
    });
  } catch (error: any) {
    if (error?.code === 6 || /already exists/i.test(String(error?.message || ""))) {
      const existing = await bookingRef.get();
      return { id: bookingRef.id, alreadyFinalized: true, ...(existing.data() || {}) };
    }

    throw error;
  }

  const bookingData = {
    customer: { fullName: context.fullName, phone: context.phone, email: context.email },
    quote: payloadToFinalize.quote || {},
    payment,
    route: payloadToFinalize.route || {},
  };
  const invoice = await createInvoiceForBooking(bookingRef.id, bookingData);
  let emailStatus = "not_configured";
  let emailId: string | null = null;

  try {
    emailId = await sendBookingConfirmationEmail({
      bookingId: bookingRef.id,
      invoiceId: String(invoice.id || bookingRef.id),
      invoiceNumber: String(invoice.invoiceNumber || ""),
      customer: { fullName: context.fullName, phone: context.phone, email: context.email },
      quote: payloadToFinalize.quote || {},
      route: payloadToFinalize.route || {},
      baseUrl: baseUrlFromRequest(request),
    });
    emailStatus = "sent";
  } catch (error) {
    console.error("Booking confirmation email failed:", error);
    emailStatus = "failed";
  }

  await bookingRef.set(
    {
      invoiceId: invoice.id || bookingRef.id,
      invoiceNumber: invoice.invoiceNumber || null,
      confirmationEmailId: emailId,
      confirmationEmailStatus: emailStatus,
      confirmationEmailSentAt: emailStatus === "sent" ? FieldValue.serverTimestamp() : null,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  return { id: bookingRef.id, alreadyFinalized: false, invoiceId: invoice.id || bookingRef.id, invoiceNumber: invoice.invoiceNumber || null };
}
