import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { sanitizePhoneInput } from "@/lib/customer-input";
import { db } from "@/lib/firebase-admin";
import { getActiveStripeKeys, getStripeSettings } from "@/lib/stripe-settings";

export const runtime = "nodejs";

type PaymentIntentPayload = {
  sessionId?: unknown;
  customer?: {
    fullName?: unknown;
    email?: unknown;
    phone?: unknown;
  };
  quote?: {
    total?: unknown;
    moveType?: unknown;
    moveSize?: unknown;
  };
};

function cleanString(value: unknown, maxLength = 160) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function cleanAmount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value * 100) : 0;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PaymentIntentPayload;
    const amount = cleanAmount(body.quote?.total);

    if (amount < 100) {
      return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });
    }

    const settings = await getStripeSettings();
    const active = getActiveStripeKeys(settings);

    if (!active.secretKey || !active.publishableKey) {
      return NextResponse.json({ error: `Stripe ${active.mode} credentials are not configured.` }, { status: 500 });
    }

    const stripe = new Stripe(active.secretKey);
    const customerEmail = cleanString(body.customer?.email, 180).toLowerCase();

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "zar",
      automatic_payment_methods: { enabled: true },
      receipt_email: customerEmail || undefined,
      description: `Wortel Movers booking - ${cleanString(body.quote?.moveType, 80) || "Move"}`,
      metadata: {
        sessionId: cleanString(body.sessionId, 120),
        customerName: cleanString(body.customer?.fullName, 120),
        customerEmail,
        customerPhone: sanitizePhoneInput("+27", cleanString(body.customer?.phone, 60)),
        moveType: cleanString(body.quote?.moveType, 80),
        moveSize: cleanString(body.quote?.moveSize, 80),
        stripeMode: active.mode,
      },
    });

    await db.collection("stripePaymentAttempts").doc(paymentIntent.id).set({
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      mode: active.mode,
      amount,
      currency: "zar",
      payload: body,
      status: paymentIntent.status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      mode: active.mode,
      publishableKey: active.publishableKey,
    });
  } catch (error) {
    console.error("Stripe PaymentIntent failed:", error);
    return NextResponse.json({ error: "Could not start Stripe payment." }, { status: 500 });
  }
}
