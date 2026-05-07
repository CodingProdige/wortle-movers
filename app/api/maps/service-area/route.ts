import { NextRequest, NextResponse } from "next/server";

type GeocodeResponse = {
  status?: string;
  error_message?: string;
  results?: {
    formatted_address?: string;
    geometry?: {
      location?: {
        lat?: number;
        lng?: number;
      };
    };
  }[];
};

type LocationCheck = {
  label: "from" | "to";
  supported: boolean;
  formattedAddress: string;
  lat: number;
  lng: number;
};

const SERVICE_BOUNDS = {
  north: -33.25,
  south: -34.45,
  west: 18.25,
  east: 19.45,
};

function isInServiceArea(lat: number, lng: number) {
  return lat <= SERVICE_BOUNDS.north && lat >= SERVICE_BOUNDS.south && lng >= SERVICE_BOUNDS.west && lng <= SERVICE_BOUNDS.east;
}

async function geocodeLocation({
  apiKey,
  placeId,
  text,
  label,
}: {
  apiKey: string;
  placeId: string;
  text: string;
  label: "from" | "to";
}): Promise<LocationCheck> {
  const params = new URLSearchParams({
    key: apiKey,
    region: "za",
  });

  if (placeId) {
    params.set("place_id", placeId);
  } else {
    params.set("address", text);
    params.set("components", "country:ZA");
  }

  const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as GeocodeResponse | null;

  if (!response.ok || data?.status !== "OK") {
    throw new Error(data?.error_message || `Could not verify the ${label} location.`);
  }

  const result = data.results?.[0];
  const lat = result?.geometry?.location?.lat;
  const lng = result?.geometry?.location?.lng;

  if (typeof lat !== "number" || typeof lng !== "number") {
    throw new Error(`Could not verify the ${label} location.`);
  }

  return {
    label,
    supported: isInServiceArea(lat, lng),
    formattedAddress: result?.formatted_address || text,
    lat,
    lng,
  };
}

export async function GET(request: NextRequest) {
  const originPlaceId = request.nextUrl.searchParams.get("originPlaceId")?.trim() || "";
  const destinationPlaceId = request.nextUrl.searchParams.get("destinationPlaceId")?.trim() || "";
  const originText = request.nextUrl.searchParams.get("originText")?.trim() || "";
  const destinationText = request.nextUrl.searchParams.get("destinationText")?.trim() || "";
  const apiKey = process.env.GOOGLE_DISTANCE_MATRIX_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Google Maps API key is not configured." }, { status: 500 });
  }

  if ((!originPlaceId && !originText) || (!destinationPlaceId && !destinationText)) {
    return NextResponse.json({ error: "Pickup and drop-off locations are required." }, { status: 400 });
  }

  try {
    const [from, to] = await Promise.all([
      geocodeLocation({ apiKey, placeId: originPlaceId, text: originText, label: "from" }),
      geocodeLocation({ apiKey, placeId: destinationPlaceId, text: destinationText, label: "to" }),
    ]);

    return NextResponse.json({
      supported: from.supported && to.supported,
      locations: {
        from,
        to,
      },
      serviceArea: "Cape Town, Paarl, Wellington, Franschhoek, and surrounding areas.",
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not verify service area." }, { status: 502 });
  }
}
