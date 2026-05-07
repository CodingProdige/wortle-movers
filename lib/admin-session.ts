import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "wortel_admin_session";

function getSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.SENDGRID_API_KEY || "wortel-local-admin-secret";
}

export function createAdminSessionValue() {
  const timestamp = Date.now().toString();
  const signature = crypto.createHmac("sha256", getSecret()).update(timestamp).digest("hex");

  return `${timestamp}.${signature}`;
}

export function isValidAdminSession(value?: string) {
  if (!value) {
    return false;
  }

  const [timestamp, signature] = value.split(".");

  if (!timestamp || !signature) {
    return false;
  }

  const age = Date.now() - Number(timestamp);

  if (!Number.isFinite(age) || age > 1000 * 60 * 60 * 12) {
    return false;
  }

  const expected = crypto.createHmac("sha256", getSecret()).update(timestamp).digest("hex");

  if (signature.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
