import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { db } from "@/lib/firebase-admin";
import { finalizePaidBookingFromPayload, FunnelPayloadLike } from "@/lib/paid-booking-finalizer";
import { getStripeSettings } from "@/lib/stripe-settings";

export const runtime = "nodejs";

async function constructStripeEvent(rawBody: string, signature: string) {
  const settings = await getStripeSettings();
  const candidates = [
    { mode: "sandbox" as const, secretKey: settings.sandboxSecretKey || "", webhookSecret: settings.sandboxWebhookSecret || "" },
    { mode: "live" as const, secretKey: settings.liveSecretKey || "", webhookSecret: settings.liveWebhookSecret || "" },
  ].filter((item) => item.secretKey && item.webhookSecret);

  for (const candidate of candidates) {
    try {
      const stripe = new Stripe(candidate.secretKey);
      return { event: stripe.webhooks.constructEvent(rawBody, signature, candidate.webhookSecret), mode: candidate.mode };
    } catch {
      // Try the next configured signing secret.
    }
  }

  throw new Error("Stripe webhook signature could not be verified.");
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature") || "";

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let rawBody = "";

  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Could not read webhook body." }, { status: 400 });
  }

  try {
    const { event, mode } = await constructStripeEvent(rawBody, signature);

    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const attemptRef = db.collection("stripePaymentAttempts").doc(paymentIntent.id);
      const attemptSnapshot = await attemptRef.get();
      const attempt = attemptSnapshot.data() as { payload?: FunnelPayloadLike } | undefined;

      if (!attempt?.payload) {
        await attemptRef.set(
          {
            paymentIntentId: paymentIntent.id,
            mode,
            status: "succeeded_missing_payload",
            webhookEventId: event.id,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
        return NextResponse.json({ ok: true, ignored: "missing_payload" });
      }

      const payload: FunnelPayloadLike = {
        ...attempt.payload,
        type: "booking",
        payment: {
          provider: "stripe",
          paymentIntentId: paymentIntent.id,
          status: "paid",
          mode,
          amount: Number(paymentIntent.amount_received || paymentIntent.amount || 0) / 100,
          currency: paymentIntent.currency || "zar",
          finalizedBy: "stripe_webhook",
        },
      };
      const booking = await finalizePaidBookingFromPayload(payload, request);

      await attemptRef.set(
        {
          status: "succeeded",
          bookingId: booking.id,
          webhookEventId: event.id,
          finalizedByWebhookAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      return NextResponse.json({ ok: true, bookingId: booking.id });
    }

    if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await db.collection("stripePaymentAttempts").doc(paymentIntent.id).set(
        {
          status: "payment_failed",
          webhookEventId: event.id,
          failureMessage: paymentIntent.last_payment_error?.message || "",
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Stripe webhook failed:", error);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 400 });
  }
}
