import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/firebase-admin";

export const runtime = "nodejs";

type ContactPayload = {
  fullName?: unknown;
  phone?: unknown;
  email?: unknown;
  service?: unknown;
  message?: unknown;
  sessionId?: unknown;
};

function cleanString(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseEmailAddress(value: string, fallbackName: string) {
  const match = value.match(/^(.*?)\s*<([^>]+)>$/);

  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, "") || fallbackName,
      email: match[2].trim(),
    };
  }

  return {
    name: fallbackName,
    email: value.trim(),
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildEmailBody({
  fullName,
  phone,
  email,
  service,
  message,
}: {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  message: string;
}) {
  const safeMessage = message || "No extra message provided.";
  const text = [
    "New Wortel Movers contact form submission",
    "",
    `Name: ${fullName}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Service: ${service}`,
    "",
    "Message:",
    safeMessage,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;color:#071226;line-height:1.5">
      <h1 style="margin:0 0 16px;font-size:24px">New Wortel Movers enquiry</h1>
      <p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Service:</strong> ${escapeHtml(service)}</p>
      <p><strong>Message:</strong></p>
      <p style="white-space:pre-wrap">${escapeHtml(safeMessage)}</p>
    </div>
  `;

  return { html, text };
}

async function sendContactEmail({
  fullName,
  phone,
  email,
  service,
  message,
  sessionId,
}: {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  sessionId: string;
}) {
  const apiKey = process.env.SENDGRID_API_KEY;

  if (!apiKey) {
    throw new Error("Email delivery is not configured. Add SENDGRID_API_KEY to the environment.");
  }

  const { html, text } = buildEmailBody({ fullName, phone, email, service, message });
  const from = parseEmailAddress(process.env.SENDGRID_FROM_EMAIL || "hello@wortelmovers.com", process.env.SENDGRID_FROM_NAME || "Wortel Movers");
  const apiBaseUrl = process.env.SENDGRID_API_BASE_URL || "https://api.sendgrid.com";

  const response = await fetch(`${apiBaseUrl}/v3/mail/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: [{ email: process.env.CONTACT_TO_EMAIL || "hello@wortelmovers.com" }],
          subject: `New moving enquiry from ${fullName}`,
          custom_args: {
            sessionId,
            source: "website-contact-form",
          },
        },
      ],
      from,
      reply_to: { email, name: fullName },
      content: [
        {
          type: "text/plain",
          value: text,
        },
        {
          type: "text/html",
          value: html,
        },
      ],
    }),
  });

  const data = (await response.json().catch(() => null)) as { errors?: { message?: string }[] } | null;

  if (!response.ok) {
    throw new Error(data?.errors?.[0]?.message || "SendGrid rejected the message.");
  }

  return response.headers.get("x-message-id");
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactPayload;

    const fullName = cleanString(body.fullName, 120);
    const phone = cleanString(body.phone, 60);
    const email = cleanString(body.email, 160);
    const service = cleanString(body.service, 80);
    const message = cleanString(body.message, 1500);
    const sessionId = cleanString(body.sessionId, 120);

    if (!fullName || !phone || !email || !service || !sessionId) {
      return NextResponse.json({ error: "Please complete the required fields." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const existingMessage = await db.collection("contactMessages").where("sessionId", "==", sessionId).limit(1).get();

    if (!existingMessage.empty) {
      const existingDoc = existingMessage.docs[0];
      const existingData = existingDoc.data();

      if (existingData.emailStatus === "sent") {
        return NextResponse.json({ error: "We have already received your message for this session." }, { status: 409 });
      }

      const emailId = await sendContactEmail({
        fullName: String(existingData.fullName || fullName),
        phone: String(existingData.phone || phone),
        email: String(existingData.email || email),
        service: String(existingData.service || service),
        message: String(existingData.message || message),
        sessionId,
      });

      await existingDoc.ref.update({
        emailId,
        emailStatus: "sent",
        emailSentAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({ ok: true });
    }

    const docRef = await db.collection("contactMessages").add({
      fullName,
      phone,
      email,
      service,
      message,
      sessionId,
      source: "website-contact-form",
      emailStatus: "pending",
      createdAt: FieldValue.serverTimestamp(),
      userAgent: request.headers.get("user-agent") || null,
    });

    const emailId = await sendContactEmail({ fullName, phone, email, service, message, sessionId });

    await docRef.update({
      emailId,
      emailStatus: "sent",
      emailSentAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form submission failed:", error);
    return NextResponse.json({ error: "We could not send your message. Please try again." }, { status: 500 });
  }
}
