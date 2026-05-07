import { NextResponse } from "next/server";

import { getActiveStripeKeys, getStripeSettings } from "@/lib/stripe-settings";

export const runtime = "nodejs";

export async function GET() {
  const settings = await getStripeSettings();
  const active = getActiveStripeKeys(settings);

  if (!active.publishableKey) {
    return NextResponse.json({ error: "Stripe publishable key is not configured." }, { status: 500 });
  }

  return NextResponse.json({
    mode: active.mode,
    publishableKey: active.publishableKey,
  });
}
