import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-session";
import { defaultPricingConfig, normalizePricingConfig, PricingConfig } from "@/lib/default-pricing";
import { db } from "@/lib/firebase-admin";

export const runtime = "nodejs";

function isAuthorized(request: NextRequest) {
  return isValidAdminSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
}

function pricingDoc() {
  return db.collection("adminConfig").doc("pricing");
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const snapshot = await pricingDoc().get();

  if (!snapshot.exists) {
    await pricingDoc().set({
      ...defaultPricingConfig,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(defaultPricingConfig);
  }

  const data = snapshot.data() as PricingConfig | undefined;

  return NextResponse.json(normalizePricingConfig(data));
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as PricingConfig | null;

  if (!body?.flows || !Array.isArray(body.flows)) {
    return NextResponse.json({ error: "Invalid pricing payload." }, { status: 400 });
  }

  const normalized = normalizePricingConfig(body);

  await pricingDoc().set(
    {
      flows: normalized.flows,
      extras: normalized.extras,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  return NextResponse.json({ ok: true });
}
