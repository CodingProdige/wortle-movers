import { escapeHtml, sendEmail } from "@/lib/email";
import { getNotificationEmailSettings } from "@/lib/email-notifications";
import { money } from "@/lib/invoices";

type BookingEmailData = {
  bookingId: string;
  invoiceId?: string;
  invoiceNumber?: string;
  customer: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
  quote: {
    moveType?: string;
    moveSize?: string;
    moveDetail?: string;
    date?: string;
    time?: string;
    total?: number;
  };
  route?: {
    from?: string;
    to?: string;
  };
  baseUrl: string;
};

function siteBaseUrl(fallback: string) {
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl.replace(/^https?:\/\//, "")}` : fallback);
  return raw.replace(/\/$/, "");
}

function assetUrl(baseUrl: string, path: string) {
  return `${siteBaseUrl(baseUrl)}${path}`;
}

function invoiceUrl(data: BookingEmailData) {
  return data.invoiceId ? `${siteBaseUrl(data.baseUrl)}/api/invoices/${encodeURIComponent(data.invoiceId)}` : "";
}

function detailRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #E5E7EB;color:#6B7280;font-size:13px;font-weight:700;width:120px;vertical-align:top">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid #E5E7EB;color:#111827;font-size:14px;font-weight:700;vertical-align:top">${escapeHtml(value || "-")}</td>
    </tr>
  `;
}

function emailShell({
  baseUrl,
  title,
  intro,
  rows,
  cta,
  footerText,
}: {
  baseUrl: string;
  title: string;
  intro: string;
  rows: string;
  cta?: { label: string; href: string };
  footerText: string;
}) {
  const logo = assetUrl(baseUrl, "/logo/white-background-logo.png");
  const footerBackground = assetUrl(baseUrl, "/backgrounds/primary-wortel-banner.png");

  return `
    <div style="margin:0;padding:0;background:#F6F7F9;font-family:Arial,Helvetica,sans-serif;color:#111827;line-height:1.5">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F6F7F9;margin:0;padding:24px 12px">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:18px;overflow:hidden">
              <tr>
                <td style="padding:28px 32px 12px">
                  <img src="${escapeHtml(logo)}" alt="Wortel Movers" width="142" style="display:block;width:142px;max-width:142px;height:auto;border:0" />
                </td>
              </tr>
              <tr>
                <td style="padding:8px 32px 4px">
                  <h1 style="margin:0;color:#071226;font-size:28px;line-height:1.16;font-weight:900">${escapeHtml(title)}</h1>
                  <p style="margin:14px 0 0;color:#374151;font-size:15px;line-height:1.65">${intro}</p>
                </td>
              </tr>
              <tr>
                <td style="padding:22px 32px 8px">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">
                    ${rows}
                  </table>
                </td>
              </tr>
              ${
                cta?.href
                  ? `<tr>
                      <td style="padding:22px 32px 30px">
                        <a href="${escapeHtml(cta.href)}" style="display:inline-block;background:#FF7900;color:#FFFFFF;text-decoration:none;border-radius:10px;padding:13px 18px;font-size:14px;font-weight:900">${escapeHtml(cta.label)}</a>
                      </td>
                    </tr>`
                  : `<tr><td style="padding:8px 32px 28px"></td></tr>`
              }
              <tr>
                <td background="${escapeHtml(footerBackground)}" style="background:#071226 url('${escapeHtml(footerBackground)}') center/cover no-repeat;padding:28px 32px;color:#FFFFFF">
                  <p style="margin:0;font-size:15px;line-height:1.6;font-weight:800">${escapeHtml(footerText)}</p>
                  <p style="margin:10px 0 0;font-size:13px;line-height:1.6;color:#F3F4F6">Wortel Movers<br />Cape Town, South Africa<br />hello@wortelmovers.com</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;
}

export async function sendBookingConfirmationEmail(data: BookingEmailData) {
  const notifications = await getNotificationEmailSettings();
  const invoiceLink = invoiceUrl(data);
  const subject = `Booking confirmed - ${data.invoiceNumber || data.bookingId}`;
  const text = [
    `Hi ${data.customer.fullName || "there"},`,
    "",
    "Your Wortel Movers booking is confirmed and payment has been received.",
    "",
    `Move: ${data.quote.moveType || "Move"}`,
    `Date: ${data.quote.date || ""} ${data.quote.time || ""}`,
    `From: ${data.route?.from || ""}`,
    `To: ${data.route?.to || ""}`,
    `Total paid: ${money(data.quote.total)}`,
    invoiceLink ? `Invoice: ${invoiceLink}` : "",
    "",
    "Thank you for booking with Wortel Movers.",
  ].filter(Boolean).join("\n");
  const html = emailShell({
    baseUrl: data.baseUrl,
    title: "Your booking is confirmed",
    intro: `Hi ${escapeHtml(data.customer.fullName || "there")}, your payment has been received and your Wortel Movers booking is confirmed.`,
    rows: [
      detailRow("Move", data.quote.moveType || "Move"),
      detailRow("Date", `${data.quote.date || ""} ${data.quote.time || ""}`.trim()),
      detailRow("From", data.route?.from || ""),
      detailRow("To", data.route?.to || ""),
      detailRow("Total paid", money(data.quote.total)),
    ].join(""),
    cta: invoiceLink ? { label: "View invoice", href: invoiceLink } : undefined,
    footerText: "Thank you for booking with Wortel Movers.",
  });

  return sendEmail({
    to: [{ email: data.customer.email || "", name: data.customer.fullName }],
    bcc: notifications.bookingCreatedBcc.map((email) => ({ email })),
    subject,
    html,
    text,
    customArgs: { bookingId: data.bookingId, invoiceId: data.invoiceId || "" },
  });
}

export async function sendQuoteEmail(data: BookingEmailData) {
  const notifications = await getNotificationEmailSettings();
  const subject = `Your Wortel Movers quote - ${money(data.quote.total)}`;
  const text = [
    `Hi ${data.customer.fullName || "there"},`,
    "",
    `Your estimated moving quote is ${money(data.quote.total)}.`,
    `Move: ${data.quote.moveType || "Move"}`,
    `Date: ${data.quote.date || ""} ${data.quote.time || ""}`,
    `From: ${data.route?.from || ""}`,
    `To: ${data.route?.to || ""}`,
    "",
    "You can return to the website to complete your booking online.",
  ].join("\n");
  const html = emailShell({
    baseUrl: data.baseUrl,
    title: "Your moving quote",
    intro: `Hi ${escapeHtml(data.customer.fullName || "there")}, here is your estimated Wortel Movers quote.`,
    rows: [
      detailRow("Estimated total", money(data.quote.total)),
      detailRow("Move", data.quote.moveType || "Move"),
      detailRow("Date", `${data.quote.date || ""} ${data.quote.time || ""}`.trim()),
      detailRow("From", data.route?.from || ""),
      detailRow("To", data.route?.to || ""),
    ].join(""),
    footerText: "You can return to the website to complete your booking online.",
  });

  return sendEmail({
    to: [{ email: data.customer.email || "", name: data.customer.fullName }],
    bcc: notifications.quoteCreatedBcc.map((email) => ({ email })),
    subject,
    html,
    text,
    customArgs: { quoteId: data.bookingId },
  });
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    paid: "Paid",
    confirmed: "Confirmed",
    scheduled: "Scheduled",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
    pending_payment: "Pending payment",
  };

  return labels[status] || status.replace(/_/g, " ");
}

export async function sendBookingStatusUpdateEmail(data: BookingEmailData & { status: string; previousStatus?: string }) {
  const notifications = await getNotificationEmailSettings();
  const invoiceLink = invoiceUrl(data);
  const label = statusLabel(data.status);
  const subject = `Booking update - ${label}`;
  const text = [
    `Hi ${data.customer.fullName || "there"},`,
    "",
    `Your Wortel Movers booking status has been updated to: ${label}.`,
    data.previousStatus ? `Previous status: ${statusLabel(data.previousStatus)}` : "",
    "",
    `Move: ${data.quote.moveType || "Move"}`,
    `Date: ${data.quote.date || ""} ${data.quote.time || ""}`,
    `From: ${data.route?.from || ""}`,
    `To: ${data.route?.to || ""}`,
    typeof data.quote.total === "number" ? `Total: ${money(data.quote.total)}` : "",
    invoiceLink ? `Invoice: ${invoiceLink}` : "",
    "",
    "If anything looks wrong, reply to this email and our team will help.",
  ].filter(Boolean).join("\n");
  const html = emailShell({
    baseUrl: data.baseUrl,
    title: "Your booking status changed",
    intro: `Hi ${escapeHtml(data.customer.fullName || "there")}, your Wortel Movers booking status is now <strong>${escapeHtml(label)}</strong>.`,
    rows: [
      detailRow("Status", label),
      data.previousStatus ? detailRow("Previous status", statusLabel(data.previousStatus)) : "",
      detailRow("Move", data.quote.moveType || "Move"),
      detailRow("Date", `${data.quote.date || ""} ${data.quote.time || ""}`.trim()),
      detailRow("From", data.route?.from || ""),
      detailRow("To", data.route?.to || ""),
      typeof data.quote.total === "number" ? detailRow("Total", money(data.quote.total)) : "",
    ].join(""),
    cta: invoiceLink ? { label: "View invoice", href: invoiceLink } : undefined,
    footerText: "If anything looks wrong, reply to this email and our team will help.",
  });

  return sendEmail({
    to: [{ email: data.customer.email || "", name: data.customer.fullName }],
    bcc: notifications.bookingUpdatedBcc.map((email) => ({ email })),
    subject,
    html,
    text,
    customArgs: { bookingId: data.bookingId, status: data.status },
  });
}
