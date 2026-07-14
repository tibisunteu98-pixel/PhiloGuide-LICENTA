"use server";

import { compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { profiles, users } from "@/lib/db/schema";
import { normalizeEmail, validateEmail, validatePassword } from "@/lib/auth-core";
import { createSession, requireUser, revokeCurrentSession } from "@/lib/auth-session";

export async function loginAction(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!validateEmail(email) || !validatePassword(password)) redirect("/login?error=credentials");

  const user = db.select().from(users).where(eq(users.emailNormalized, email)).get();
  const valid = user && !user.disabledAt && await compare(password, user.passwordHash);
  if (!valid) redirect("/login?error=credentials");

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction() {
  await revokeCurrentSession();
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const displayName = String(formData.get("displayName") ?? "").trim();
  if (displayName.length < 1 || displayName.length > 80) redirect("/profile?error=displayName");
  db.update(profiles).set({ displayName, updatedAt: new Date() }).where(eq(profiles.userId, user.id)).run();
  redirect("/profile?saved=1");
}
