import { NextResponse } from "next/server";

import { defaultPricingConfig, normalizePricingConfig, PricingConfig } from "@/lib/default-pricing";
import { db } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET() {
  const snapshot = await db.collection("adminConfig").doc("pricing").get();

  if (!snapshot.exists) {
    return NextResponse.json(defaultPricingConfig);
  }

  return NextResponse.json(normalizePricingConfig(snapshot.data() as PricingConfig | undefined));
}
