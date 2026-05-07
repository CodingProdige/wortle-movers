import { NextRequest, NextResponse } from "next/server";

import { defaultVehicles, Vehicle } from "@/lib/default-vehicles";
import { db } from "@/lib/firebase-admin";

export const runtime = "nodejs";

function cleanString(value: string | null, maxLength = 80) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isEligible(vehicle: Vehicle, moveType: string, requiresLargeHeavy: boolean) {
  if (!vehicle.active) return false;
  const eligibleFlowIds = Array.isArray(vehicle.eligibleFlowIds)
    ? vehicle.eligibleFlowIds
    : [
        vehicle.eligibleHome ? "home" : "",
        vehicle.eligibleOffice ? "office" : "",
        vehicle.eligibleSmall ? "small" : "",
      ].filter(Boolean);

  if (!eligibleFlowIds.includes(moveType)) return false;
  if (requiresLargeHeavy && !vehicle.eligibleLargeHeavy) return false;
  return true;
}

async function loadVehicles() {
  const snapshot = await db.collection("vehicles").orderBy("name").get();

  if (snapshot.empty) {
    return defaultVehicles;
  }

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Vehicle[];
}

function addDays(dateText: string, days: number) {
  const date = new Date(`${dateText}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function todayDateText() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDateText(value?: string | null) {
  const text = String(value || "").trim();
  const slashMatch = text.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);

  if (slashMatch) {
    return `${slashMatch[1]}-${slashMatch[2]}-${slashMatch[3]}`;
  }

  return text;
}

function resolveVehicleId(
  booking: {
    vehicleId?: string;
    vehicle?: {
      id?: string;
      name?: string;
      registration?: string;
    } | null;
  },
  vehicles: Vehicle[],
) {
  if (booking.vehicleId) return booking.vehicleId;
  if (booking.vehicle?.id) return booking.vehicle.id;

  const bookingName = String(booking.vehicle?.name || "").trim().toLowerCase();
  const bookingRegistration = String(booking.vehicle?.registration || "").trim().toLowerCase();

  return (
    vehicles.find((vehicle) => {
      const name = String(vehicle.name || "").trim().toLowerCase();
      const registration = String(vehicle.registration || "").trim().toLowerCase();
      return Boolean((bookingRegistration && registration === bookingRegistration) || (bookingName && name === bookingName));
    })?.id || ""
  );
}

function bookingDate(booking: { bookingDate?: string; quote?: { date?: string } }) {
  return booking.bookingDate || booking.quote?.date || "";
}

function availabilityForDate(vehicles: Vehicle[], bookings: { vehicleId?: string; vehicle?: { id?: string; name?: string; registration?: string } | null; status?: string; bookingDate?: string; quote?: { date?: string } }[], date: string) {
  const dateBookings = bookings.filter((booking) => normalizeDateText(bookingDate(booking)) === date && booking.status !== "cancelled");
  const availableVehicles = vehicles
    .map((vehicle) => {
      const bookedMoves = dateBookings.filter((booking) => resolveVehicleId(booking, vehicles) === vehicle.id).length;
      const remainingMoves = Math.max(0, vehicle.maxMovesPerDay - bookedMoves);
      return { ...vehicle, bookedMoves, remainingMoves };
    })
    .filter((vehicle) => vehicle.remainingMoves > 0);

  return {
    date,
    available: availableVehicles.length > 0,
    availableVehicles,
    checkedVehicles: vehicles.length,
    totalRemainingMoves: availableVehicles.reduce((total, vehicle) => total + vehicle.remainingMoves, 0),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = normalizeDateText(cleanString(searchParams.get("date"), 20));
  const start = normalizeDateText(cleanString(searchParams.get("start"), 20));
  const days = Math.max(1, Math.min(31, Number(searchParams.get("days")) || 0));
  const moveType = cleanString(searchParams.get("moveType"), 20);
  const requiresLargeHeavy = searchParams.get("largeHeavy") === "true";

  if ((!date && !start) || !moveType) {
    return NextResponse.json({ error: "Date and move type are required." }, { status: 400 });
  }

  const vehicles = (await loadVehicles()).filter((vehicle) => isEligible(vehicle, moveType, requiresLargeHeavy));
  const bookingsSnapshot = await db.collection("funnelBookings").get();
  const bookings = bookingsSnapshot.docs
    .map((doc) => doc.data() as { vehicleId?: string; vehicle?: { id?: string; name?: string; registration?: string } | null; status?: string; bookingDate?: string; quote?: { date?: string } })
    .filter((booking) => booking.status !== "cancelled");

  if (!date && start && days) {
    const safeStart = start < todayDateText() ? todayDateText() : start;
    const dates = Array.from({ length: days }, (_, index) => availabilityForDate(vehicles, bookings, addDays(safeStart, index)));

    return NextResponse.json({
      ok: true,
      dates,
      checkedVehicles: vehicles.length,
      required: { moveType, requiresLargeHeavy },
    });
  }

  if (date < todayDateText()) {
    return NextResponse.json({ error: "Past dates cannot be selected." }, { status: 400 });
  }

  const dayAvailability = availabilityForDate(vehicles, bookings, date);

  return NextResponse.json({
    ok: true,
    available: dayAvailability.available,
    availableVehicles: dayAvailability.availableVehicles,
    checkedVehicles: dayAvailability.checkedVehicles,
    required: { moveType, requiresLargeHeavy },
  });
}
