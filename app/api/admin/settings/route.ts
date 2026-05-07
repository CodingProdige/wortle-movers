import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { hashAdminPassword } from "@/lib/admin-password";
import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-session";
import { getNotificationEmailSettings, parseNotificationSettings, publicNotificationSettings } from "@/lib/email-notifications";
import { db } from "@/lib/firebase-admin";
import { getStripeSettings, publicStripeSettings, StripeMode } from "@/lib/stripe-settings";

export const runtime = "nodejs";

function isAuthorized(request: NextRequest) {
  return isValidAdminSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const snapshot = await db.collection("adminConfig").doc("settings").get();
  const data = snapshot.data() as { passwordUpdatedAt?: { toDate?: () => Date } } | undefined;
  const passwordUpdatedAt = data?.passwordUpdatedAt?.toDate?.()?.toISOString() || null;
  const stripe = publicStripeSettings(await getStripeSettings());
  const notifications = publicNotificationSettings(await getNotificationEmailSettings());

  return NextResponse.json({ passwordUpdatedAt, stripe, notifications });
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    password?: unknown;
    confirmPassword?: unknown;
    stripe?: {
      mode?: unknown;
      livePublishableKey?: unknown;
      liveSecretKey?: unknown;
      liveWebhookSecret?: unknown;
      sandboxPublishableKey?: unknown;
      sandboxSecretKey?: unknown;
      sandboxWebhookSecret?: unknown;
    };
    notifications?: {
      bookingCreatedBcc?: unknown;
      bookingUpdatedBcc?: unknown;
      quoteCreatedBcc?: unknown;
      contactSubmissionBcc?: unknown;
    };
  } | null;
  const stripe = body?.stripe;
  const notifications = body?.notifications;

  if (notifications) {
    await db.collection("adminConfig").doc("settings").set(
      {
        notifications: parseNotificationSettings(notifications),
        notificationsUpdatedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return NextResponse.json({ ok: true });
  }

  if (stripe) {
    const current = await getStripeSettings();
    const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");
    const mode: StripeMode = stripe.mode === "sandbox" ? "sandbox" : "live";
    const liveSecretKey = clean(stripe.liveSecretKey);
    const liveWebhookSecret = clean(stripe.liveWebhookSecret);
    const sandboxSecretKey = clean(stripe.sandboxSecretKey);
    const sandboxWebhookSecret = clean(stripe.sandboxWebhookSecret);

    await db.collection("adminConfig").doc("settings").set(
      {
        stripe: {
          mode,
          livePublishableKey: clean(stripe.livePublishableKey),
          liveSecretKey: liveSecretKey || current.liveSecretKey || "",
          liveWebhookSecret: liveWebhookSecret || current.liveWebhookSecret || "",
          sandboxPublishableKey: clean(stripe.sandboxPublishableKey),
          sandboxSecretKey: sandboxSecretKey || current.sandboxSecretKey || "",
          sandboxWebhookSecret: sandboxWebhookSecret || current.sandboxWebhookSecret || "",
        },
        stripeUpdatedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return NextResponse.json({ ok: true });
  }

  const password = typeof body?.password === "string" ? body.password : "";
  const confirmPassword = typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  if (password !== confirmPassword) {
    return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
  }

  await db.collection("adminConfig").doc("settings").set(
    {
      passwordHash: hashAdminPassword(password),
      passwordUpdatedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  return NextResponse.json({ ok: true });
}
