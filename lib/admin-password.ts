import crypto from "crypto";

const DEFAULT_ADMIN_PASSWORD = "DillonJurgens@0";

export function getDefaultAdminPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

export function hashAdminPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");

  return `${salt}:${hash}`;
}

export function verifyAdminPassword(password: string, storedHash?: string | null) {
  if (!storedHash) {
    return password === getDefaultAdminPassword();
  }

  const [salt, hash] = storedHash.split(":");

  if (!salt || !hash) {
    return false;
  }

  const nextHash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");

  if (nextHash.length !== hash.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(nextHash), Buffer.from(hash));
}
