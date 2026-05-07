import { db } from "@/lib/firebase-admin";

export type StripeMode = "live" | "sandbox";

export type StripeSettings = {
  mode: StripeMode;
  livePublishableKey?: string;
  liveSecretKey?: string;
  liveWebhookSecret?: string;
  sandboxPublishableKey?: string;
  sandboxSecretKey?: string;
  sandboxWebhookSecret?: string;
};

type SettingsDoc = {
  stripe?: StripeSettings;
};

function cleanKey(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function maskKey(value?: string) {
  if (!value) return "";
  if (value.length <= 12) return "Configured";
  return `${value.slice(0, 7)}...${value.slice(-4)}`;
}

export async function getStripeSettings() {
  const snapshot = await db.collection("adminConfig").doc("settings").get();
  const data = snapshot.data() as SettingsDoc | undefined;
  const saved: Partial<StripeSettings> = data?.stripe || {};

  return {
    mode: saved.mode === "sandbox" ? "sandbox" : "live",
    livePublishableKey: cleanKey(saved.livePublishableKey) || cleanKey(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
    liveSecretKey: cleanKey(saved.liveSecretKey) || cleanKey(process.env.STRIPE_SECRET_KEY),
    liveWebhookSecret: cleanKey(saved.liveWebhookSecret) || cleanKey(process.env.STRIPE_WEBHOOK_SECRET),
    sandboxPublishableKey: cleanKey(saved.sandboxPublishableKey) || cleanKey(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY_TEST),
    sandboxSecretKey: cleanKey(saved.sandboxSecretKey) || cleanKey(process.env.STRIPE_SECRET_KEY_TEST),
    sandboxWebhookSecret: cleanKey(saved.sandboxWebhookSecret) || cleanKey(process.env.STRIPE_WEBHOOK_SECRET_TEST),
  } satisfies StripeSettings;
}

export function getActiveStripeKeys(settings: StripeSettings) {
  const isSandbox = settings.mode === "sandbox";

  return {
    mode: isSandbox ? "sandbox" : "live",
    publishableKey: isSandbox ? settings.sandboxPublishableKey || "" : settings.livePublishableKey || "",
    secretKey: isSandbox ? settings.sandboxSecretKey || "" : settings.liveSecretKey || "",
    webhookSecret: isSandbox ? settings.sandboxWebhookSecret || "" : settings.liveWebhookSecret || "",
  };
}

export function publicStripeSettings(settings: StripeSettings) {
  return {
    mode: settings.mode,
    livePublishableKey: settings.livePublishableKey || "",
    liveSecretKeyMasked: maskKey(settings.liveSecretKey),
    liveSecretKeyConfigured: Boolean(settings.liveSecretKey),
    liveWebhookSecretMasked: maskKey(settings.liveWebhookSecret),
    liveWebhookSecretConfigured: Boolean(settings.liveWebhookSecret),
    sandboxPublishableKey: settings.sandboxPublishableKey || "",
    sandboxSecretKeyMasked: maskKey(settings.sandboxSecretKey),
    sandboxSecretKeyConfigured: Boolean(settings.sandboxSecretKey),
    sandboxWebhookSecretMasked: maskKey(settings.sandboxWebhookSecret),
    sandboxWebhookSecretConfigured: Boolean(settings.sandboxWebhookSecret),
  };
}
