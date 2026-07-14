import { createHash, randomBytes, randomUUID } from "node:crypto";

export const SESSION_COOKIE = "philo_session";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function normalizeEmail(email: string) {
  return email.trim().toLocaleLowerCase("en-US");
}

export function validateEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function passwordByteLength(password: string) {
  return Buffer.byteLength(password, "utf8");
}

export function validatePassword(password: string) {
  const bytes = passwordByteLength(password);
  return bytes >= 8 && bytes <= 72;
}

export function createOpaqueToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function newId() {
  return randomUUID();
}

export function sessionCookieOptions(expires: Date, production: boolean) {
  return { httpOnly: true as const, sameSite: "lax" as const, secure: production, path: "/", expires };
}
