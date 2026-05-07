import { db } from "@/lib/firebase-admin";

export type NotificationEmailSettings = {
  bookingCreatedBcc: string[];
  bookingUpdatedBcc: string[];
  quoteCreatedBcc: string[];
  contactSubmissionBcc: string[];
};

type SettingsDoc = {
  notifications?: Partial<Record<keyof NotificationEmailSettings, unknown>>;
};

function normalizeEmailList(value: unknown) {
  const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[\n,;]/) : [];

  return Array.from(
    new Set(
      values
        .map((item) => String(item || "").trim().toLowerCase())
        .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)),
    ),
  );
}

function envList(name: string) {
  return normalizeEmailList(process.env[name]);
}

export function publicNotificationSettings(settings: NotificationEmailSettings) {
  return {
    bookingCreatedBcc: settings.bookingCreatedBcc.join(", "),
    bookingUpdatedBcc: settings.bookingUpdatedBcc.join(", "),
    quoteCreatedBcc: settings.quoteCreatedBcc.join(", "),
    contactSubmissionBcc: settings.contactSubmissionBcc.join(", "),
  };
}

export async function getNotificationEmailSettings(): Promise<NotificationEmailSettings> {
  const snapshot = await db.collection("adminConfig").doc("settings").get();
  const data = snapshot.data() as SettingsDoc | undefined;
  const saved = data?.notifications || {};

  return {
    bookingCreatedBcc: normalizeEmailList(saved.bookingCreatedBcc).length ? normalizeEmailList(saved.bookingCreatedBcc) : envList("BOOKING_CREATED_BCC_EMAILS"),
    bookingUpdatedBcc: normalizeEmailList(saved.bookingUpdatedBcc).length ? normalizeEmailList(saved.bookingUpdatedBcc) : envList("BOOKING_UPDATED_BCC_EMAILS"),
    quoteCreatedBcc: normalizeEmailList(saved.quoteCreatedBcc).length ? normalizeEmailList(saved.quoteCreatedBcc) : envList("QUOTE_CREATED_BCC_EMAILS"),
    contactSubmissionBcc: normalizeEmailList(saved.contactSubmissionBcc).length ? normalizeEmailList(saved.contactSubmissionBcc) : envList("CONTACT_SUBMISSION_BCC_EMAILS"),
  };
}

export function parseNotificationSettings(input: {
  bookingCreatedBcc?: unknown;
  bookingUpdatedBcc?: unknown;
  quoteCreatedBcc?: unknown;
  contactSubmissionBcc?: unknown;
}): NotificationEmailSettings {
  return {
    bookingCreatedBcc: normalizeEmailList(input.bookingCreatedBcc),
    bookingUpdatedBcc: normalizeEmailList(input.bookingUpdatedBcc),
    quoteCreatedBcc: normalizeEmailList(input.quoteCreatedBcc),
    contactSubmissionBcc: normalizeEmailList(input.contactSubmissionBcc),
  };
}
