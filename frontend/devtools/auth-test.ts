// DEVTOOLS: teste M5 pe o baza temporara izolata; nu atinge baza demo.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { compare, hash } from "bcryptjs";
import { and, eq, gt, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { profiles, sessions, userBooks, users } from "../src/lib/db/schema";
import { createOpaqueToken, hashSessionToken, newId, normalizeEmail, sessionCookieOptions } from "../src/lib/auth-core";
import { hasPermission } from "../src/lib/auth-roles";

async function main() {
const folder = mkdtempSync(path.join(tmpdir(), "philoguide-auth-"));
const sqlite = new Database(path.join(folder, "test.sqlite"));
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite);
try {
  migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  const now = new Date();
  const password = "Test-pass-123";
  const passwordHash = await hash(password, 4);
  const userId = newId();
  db.insert(users).values({ id: userId, email: "User@Example.ro", emailNormalized: normalizeEmail("User@Example.ro"), passwordHash, role: "user", createdAt: now, updatedAt: now }).run();
  db.insert(profiles).values({ userId, displayName: "Initial", createdAt: now, updatedAt: now }).run();
  assert(await compare(password, passwordHash));
  assert(!(await compare("wrong-pass", passwordHash)));
  assert.notEqual(passwordHash, password);
  assert.throws(() => db.insert(users).values({ id: newId(), email: "user@example.ro", emailNormalized: normalizeEmail("user@example.ro"), passwordHash, role: "user", createdAt: now, updatedAt: now }).run());

  const rawToken = createOpaqueToken();
  const tokenHash = hashSessionToken(rawToken);
  db.insert(sessions).values({ id: newId(), tokenHash, userId, createdAt: now, expiresAt: new Date(now.getTime() + 60_000) }).run();
  assert.notEqual(rawToken, tokenHash);
  assert.equal(db.select().from(sessions).where(and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt), gt(sessions.expiresAt, now))).get()?.userId, userId);
  db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.tokenHash, tokenHash)).run();
  assert.equal(db.select().from(sessions).where(and(eq(sessions.tokenHash, tokenHash), isNull(sessions.revokedAt))).get(), undefined);
  const expiredHash = hashSessionToken(createOpaqueToken());
  db.insert(sessions).values({ id: newId(), tokenHash: expiredHash, userId, createdAt: now, expiresAt: new Date(now.getTime() - 1) }).run();
  assert.equal(db.select().from(sessions).where(and(eq(sessions.tokenHash, expiredHash), gt(sessions.expiresAt, now))).get(), undefined);

  db.update(profiles).set({ displayName: "Persistent" }).where(eq(profiles.userId, userId)).run();
  assert.equal(db.select().from(profiles).where(eq(profiles.userId, userId)).get()?.displayName, "Persistent");
  assert.equal(hasPermission("guest", "profile:read"), false);
  assert.equal(hasPermission("user", "admin:dashboard:read"), false);
  assert.equal(hasPermission("admin", "admin:dashboard:read"), true);
  const options = sessionCookieOptions(new Date(now.getTime() + 1000), false);
  assert.deepEqual({ httpOnly: options.httpOnly, sameSite: options.sameSite, secure: options.secure, path: options.path }, { httpOnly: true, sameSite: "lax", secure: false, path: "/" });

  const sourceId = "book-test";
  db.insert(userBooks).values({ id: newId(), userId, sourceId, firstQuestion: "Prima intrebare", status: "want_to_read", firstRecommendedAt: now, updatedAt: now }).run();
  assert.throws(() => db.insert(userBooks).values({ id: newId(), userId, sourceId, firstQuestion: "Alta", status: "read", firstRecommendedAt: now, updatedAt: now }).run());
  db.delete(users).where(eq(users.id, userId)).run();
  assert.equal(db.select().from(profiles).where(eq(profiles.userId, userId)).get(), undefined);
  assert.equal(db.select().from(sessions).where(eq(sessions.userId, userId)).all().length, 0);
  console.log("DEVTOOLS: auth M5 PASS (hash, sesiuni, roluri, profil, FK si unicitate; DB temporara izolata). ");
} finally {
  sqlite.close();
  rmSync(folder, { recursive: true, force: true });
}
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
