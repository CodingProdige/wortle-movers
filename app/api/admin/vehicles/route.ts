import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-session";
import { defaultVehicles, Vehicle } from "@/lib/default-vehicles";
import { db } from "@/lib/firebase-admin";
import { defaultPricingConfig, normalizePricingConfig, PricingConfig } from "@/lib/default-pricing";

export const runtime = "nodejs";

function isAuthorized(request: NextRequest) {
  return isValidAdminSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

function cleanVehicle(vehicle: Vehicle): Vehicle {
  const fallbackFlowIds = [
    vehicle.eligibleHome ? "home" : "",
    vehicle.eligibleOffice ? "office" : "",
    vehicle.eligibleSmall ? "small" : "",
  ].filter(Boolean);
  const hasFlowIds = Array.isArray(vehicle.eligibleFlowIds);
  const eligibleFlowIds = hasFlowIds
    ? (vehicle.eligibleFlowIds || []).map((id) => String(id).trim().slice(0, 80)).filter(Boolean)
    : fallbackFlowIds;

  return {
    id: vehicle.id,
    name: String(vehicle.name || "Vehicle").trim().slice(0, 80),
    registration: String(vehicle.registration || "").trim().slice(0, 40),
    active: Boolean(vehicle.active),
    maxMovesPerDay: Math.max(1, Math.min(20, Number(vehicle.maxMovesPerDay) || 1)),
    eligibleHome: hasFlowIds ? eligibleFlowIds.includes("home") : Boolean(vehicle.eligibleHome),
    eligibleOffice: hasFlowIds ? eligibleFlowIds.includes("office") : Boolean(vehicle.eligibleOffice),
    eligibleSmall: hasFlowIds ? eligibleFlowIds.includes("small") : Boolean(vehicle.eligibleSmall),
    eligibleLargeHeavy: Boolean(vehicle.eligibleLargeHeavy),
    eligibleFlowIds,
  };
}

async function loadPricingFlows() {
  const snapshot = await db.collection("adminConfig").doc("pricing").get();
  const pricing = snapshot.exists ? normalizePricingConfig(snapshot.data() as PricingConfig | undefined) : defaultPricingConfig;

  return pricing.flows.map((flow) => ({
    id: flow.id,
    title: flow.title,
    description: flow.description,
  }));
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

async function loadVehicleBookings(vehicles: Vehicle[]) {
  const snapshot = await db.collection("funnelBookings").get();
  const bookingsByVehicle: Record<string, unknown[]> = {};

  snapshot.docs.forEach((doc) => {
    const data = doc.data() as {
      vehicleId?: string;
      vehicle?: {
        id?: string;
        name?: string;
        registration?: string;
      } | null;
      status?: string;
      bookingDate?: string;
      bookingTime?: string;
      customer?: { fullName?: string };
      quote?: { total?: number; moveType?: string; moveSize?: string; date?: string; time?: string };
    };
    const vehicleId = resolveVehicleId(data, vehicles);

    if (!vehicleId || data.status === "cancelled") return;

    const bookingDate = data.bookingDate || data.quote?.date || "";
    const bookingTime = data.bookingTime || data.quote?.time || "";

    bookingsByVehicle[vehicleId] ||= [];
    bookingsByVehicle[vehicleId].push({
      id: doc.id,
      date: bookingDate,
      time: bookingTime,
      customer: data.customer?.fullName || "Customer",
      moveType: data.quote?.moveType || "",
      moveSize: data.quote?.moveSize || "",
      amount: data.quote?.total || 0,
      status: data.status || "",
    });
  });

  Object.keys(bookingsByVehicle).forEach((vehicleId) => {
    bookingsByVehicle[vehicleId] = bookingsByVehicle[vehicleId]
      .sort((a, b) => String((a as { date?: string }).date || "").localeCompare(String((b as { date?: string }).date || "")))
      .slice(0, 12);
  });

  return bookingsByVehicle;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const snapshot = await db.collection("vehicles").orderBy("name").get();

  if (snapshot.empty) {
    await Promise.all(
      defaultVehicles.map((vehicle) =>
        db.collection("vehicles").doc(vehicle.id).set({
          ...vehicle,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        }),
      ),
    );

    return NextResponse.json({ vehicles: defaultVehicles, flows: await loadPricingFlows(), bookingsByVehicle: await loadVehicleBookings(defaultVehicles) });
  }

  const vehicles = snapshot.docs.map((doc) => {
    const vehicle = { id: doc.id, ...doc.data() } as Vehicle;
    return cleanVehicle(vehicle);
  });

  return NextResponse.json({
    vehicles,
    flows: await loadPricingFlows(),
    bookingsByVehicle: await loadVehicleBookings(vehicles),
  });
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { vehicles?: Vehicle[] } | null;

  if (!body?.vehicles || !Array.isArray(body.vehicles)) {
    return NextResponse.json({ error: "Invalid vehicles payload." }, { status: 400 });
  }

  const cleanVehicles = body.vehicles.map(cleanVehicle);
  const batch = db.batch();
  const existing = await db.collection("vehicles").get();
  const nextIds = new Set(cleanVehicles.map((vehicle) => vehicle.id));

  existing.docs.forEach((doc) => {
    if (!nextIds.has(doc.id)) {
      batch.delete(doc.ref);
    }
  });

  cleanVehicles.forEach((vehicle) => {
    batch.set(
      db.collection("vehicles").doc(vehicle.id),
      {
        ...vehicle,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });

  await batch.commit();

  return NextResponse.json({ ok: true, vehicles: cleanVehicles });
}
