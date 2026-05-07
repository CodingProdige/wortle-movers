type EmailAddress = {
  email: string;
  name?: string;
};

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

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendEmail({
  to,
  bcc,
  subject,
  html,
  text,
  replyTo,
  customArgs,
}: {
  to: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  html: string;
  text: string;
  replyTo?: EmailAddress;
  customArgs?: Record<string, string>;
}) {
  const apiKey = process.env.SENDGRID_API_KEY;

  if (!apiKey) {
    throw new Error("Email delivery is not configured. Add SENDGRID_API_KEY to the environment.");
  }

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
          to,
          ...(bcc?.length ? { bcc } : {}),
          subject,
          custom_args: customArgs,
        },
      ],
      from,
      reply_to: replyTo,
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
