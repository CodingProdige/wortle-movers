import { NextRequest, NextResponse } from "next/server";

type GoogleSuggestion = {
  placePrediction?: {
    placeId?: string;
    text?: {
      text?: string;
    };
    structuredFormat?: {
      mainText?: {
        text?: string;
      };
      secondaryText?: {
        text?: string;
      };
    };
  };
};

export async function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams.get("input")?.trim() || "";
  const sessionToken = request.nextUrl.searchParams.get("sessionToken")?.trim() || "";
  const apiKey = process.env.GOOGLE_DISTANCE_MATRIX_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Google Maps API key is not configured." }, { status: 500 });
  }

  if (input.length < 3) {
    return NextResponse.json({ suggestions: [] });
  }

  const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text",
    },
    body: JSON.stringify({
      input,
      includedRegionCodes: ["za"],
      languageCode: "en",
      regionCode: "za",
      sessionToken: sessionToken || undefined,
    }),
  });

  const data = (await response.json().catch(() => null)) as { suggestions?: GoogleSuggestion[]; error?: { message?: string } } | null;

  if (!response.ok) {
    return NextResponse.json({ error: data?.error?.message || "Could not fetch address suggestions." }, { status: response.status });
  }

  const suggestions =
    data?.suggestions
      ?.map((item) => {
        const prediction = item.placePrediction;

        if (!prediction?.placeId || !prediction.text?.text) {
          return null;
        }

        return {
          placeId: prediction.placeId,
          description: prediction.text.text,
          mainText: prediction.structuredFormat?.mainText?.text || prediction.text.text,
          secondaryText: prediction.structuredFormat?.secondaryText?.text || "",
        };
      })
      .filter(Boolean) || [];

  return NextResponse.json({ suggestions });
}
