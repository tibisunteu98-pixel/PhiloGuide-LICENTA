// DEVTOOLS: seed idempotent pentru conturile locale demo; parolele vin numai din env.
import Database from "better-sqlite3";
import { hash } from "bcryptjs";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import path from "node:path";
import { existsSync } from "node:fs";
import { profiles, users } from "../src/lib/db/schema";
import { newId, normalizeEmail, validateEmail, validatePassword } from "../src/lib/auth-core";

async function main() {
const envFile = path.resolve(process.cwd(), ".env.local");
if (existsSync(envFile)) {
  (process as typeof process & { loadEnvFile(file: string): void }).loadEnvFile(envFile);
}
const definitions = [
  { role: "user" as const, email: process.env.PHILOGUIDE_DEMO_USER_EMAIL ?? "user@philoguide.local", password: process.env.PHILOGUIDE_DEMO_USER_PASSWORD, displayName: "Utilizator Demo" },
  { role: "admin" as const, email: process.env.PHILOGUIDE_DEMO_ADMIN_EMAIL ?? "admin@philoguide.local", password: process.env.PHILOGUIDE_DEMO_ADMIN_PASSWORD, displayName: "Administrator Demo" },
];
for (const item of definitions) {
  if (!item.password || !validatePassword(item.password)) throw new Error(`DEVTOOLS: lipseste sau este invalida parola env pentru rolul ${item.role} (8-72 bytes UTF-8).`);
  if (!validateEmail(normalizeEmail(item.email))) throw new Error(`DEVTOOLS: email invalid pentru rolul ${item.role}.`);
}

const databasePath = path.resolve(process.cwd(), process.env.PHILOGUIDE_DATABASE_PATH ?? "./data/philoguide.sqlite");
const sqlite = new Database(databasePath);
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite);
for (const item of definitions) {
  const emailNormalized = normalizeEmail(item.email);
  const existing = db.select({ id: users.id }).from(users).where(eq(users.emailNormalized, emailNormalized)).get();
  const now = new Date();
  const passwordHash = await hash(item.password!, 12);
  const userId = existing?.id ?? newId();
  if (existing) db.update(users).set({ email: item.email, passwordHash, role: item.role, disabledAt: null, updatedAt: now }).where(eq(users.id, userId)).run();
  else db.insert(users).values({ id: userId, email: item.email, emailNormalized, passwordHash, role: item.role, createdAt: now, updatedAt: now }).run();
  db.insert(profiles).values({ userId, displayName: item.displayName, createdAt: now, updatedAt: now }).onConflictDoUpdate({ target: profiles.userId, set: { displayName: item.displayName, updatedAt: now } }).run();
  console.log(`DEVTOOLS: seed ${item.role}: ${item.email}`);
}
sqlite.close();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
