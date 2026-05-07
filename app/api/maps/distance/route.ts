import { NextRequest, NextResponse } from "next/server";

const COASTAL_DIESEL_PRICE_PER_LITRE = 25.0363;
const TRUCK_DIESEL_LITRES_PER_100KM = 14;

type DistanceMatrixResponse = {
  status?: string;
  error_message?: string;
  rows?: {
    elements?: {
      status?: string;
      distance?: {
        text?: string;
        value?: number;
      };
      duration?: {
        text?: string;
        value?: number;
      };
    }[];
  }[];
};

function buildLocation(placeId: string, fallbackText: string) {
  if (placeId) {
    return `place_id:${placeId}`;
  }

  return fallbackText;
}

export async function GET(request: NextRequest) {
  const originPlaceId = request.nextUrl.searchParams.get("originPlaceId")?.trim() || "";
  const destinationPlaceId = request.nextUrl.searchParams.get("destinationPlaceId")?.trim() || "";
  const originText = request.nextUrl.searchParams.get("originText")?.trim() || "";
  const destinationText = request.nextUrl.searchParams.get("destinationText")?.trim() || "";
  const apiKey = process.env.GOOGLE_DISTANCE_MATRIX_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Google Distance Matrix API key is not configured." }, { status: 500 });
  }

  if ((!originPlaceId && !originText) || (!destinationPlaceId && !destinationText)) {
    return NextResponse.json({ error: "Origin and destination are required." }, { status: 400 });
  }

  const params = new URLSearchParams({
    origins: buildLocation(originPlaceId, originText),
    destinations: buildLocation(destinationPlaceId, destinationText),
    mode: "driving",
    units: "metric",
    key: apiKey,
  });

  const response = await fetch(`https://maps.googleapis.com/maps/api/distancematrix/json?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as DistanceMatrixResponse | null;

  if (!response.ok || data?.status !== "OK") {
    return NextResponse.json({ error: data?.error_message || "Could not calculate the travel distance." }, { status: 502 });
  }

  const element = data.rows?.[0]?.elements?.[0];

  if (!element || element.status !== "OK" || !element.distance?.value) {
    return NextResponse.json({ error: "No driving route was found between those locations." }, { status: 404 });
  }

  const distanceKm = element.distance.value / 1000;
  const estimatedLitres = (distanceKm * TRUCK_DIESEL_LITRES_PER_100KM) / 100;
  const estimatedFuelCost = estimatedLitres * COASTAL_DIESEL_PRICE_PER_LITRE;

  return NextResponse.json({
    distanceText: element.distance.text,
    durationText: element.duration?.text || "",
    distanceKm: Number(distanceKm.toFixed(1)),
    fuel: {
      estimatedLitres: Number(estimatedLitres.toFixed(1)),
      estimatedCost: Math.round(estimatedFuelCost),
      dieselPricePerLitre: COASTAL_DIESEL_PRICE_PER_LITRE,
      litresPer100Km: TRUCK_DIESEL_LITRES_PER_100KM,
      source: "DMRE Fuel Prices effective from 01 April 2026: Diesel 0.05% sulphur coastal wholesale price.",
    },
  });
}
