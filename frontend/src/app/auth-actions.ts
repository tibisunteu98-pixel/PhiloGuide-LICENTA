"use server";

import { compare, hashSync } from "bcryptjs";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { profiles, users } from "@/lib/db/schema";
import { normalizeEmail, validateEmail, validatePassword } from "@/lib/auth-core";
import { createSession, requireUser, revokeCurrentSession } from "@/lib/auth-session";
import { enforceRateLimits, networkIdentityFromHeaders } from "@/lib/rate-limit";

const DUMMY_PASSWORD_HASH = hashSync("PhiloGuide timing-only password", 12);

export async function loginAction(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!validateEmail(email) || !validatePassword(password)) redirect("/login?error=credentials");

  const networkIdentity = networkIdentityFromHeaders(await headers());
  const rate = enforceRateLimits([
    { scope: "login-network-15m", identity: networkIdentity, limit: 10, windowMs: 15 * 60_000 },
    { scope: "login-email-15m", identity: `email:${email}`, limit: 5, windowMs: 15 * 60_000 },
  ]);
  if (!rate.allowed) redirect("/login?error=rate");

  const user = db.select().from(users).where(eq(users.emailNormalized, email)).get();
  const passwordMatches = await compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  const valid = Boolean(user && !user.disabledAt && passwordMatches);
  if (!valid) redirect("/login?error=credentials");

  await createSession(user!.id);
  redirect("/");
}

export async function logoutAction() {
  await revokeCurrentSession();
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const rate = enforceRateLimits([{ scope: "profile-action-minute", identity: `user:${user.id}:${networkIdentityFromHeaders(await headers())}`, limit: 30, windowMs: 60_000 }]);
  if (!rate.allowed) redirect("/profile?error=rate");
  const displayName = String(formData.get("displayName") ?? "").trim();
  if (displayName.length < 1 || displayName.length > 80) redirect("/profile?error=displayName");
  db.update(profiles).set({ displayName, updatedAt: new Date() }).where(eq(profiles.userId, user.id)).run();
  redirect("/profile?saved=1");
}
