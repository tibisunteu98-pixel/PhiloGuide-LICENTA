import "server-only";

import { and, desc, eq, gt, isNull, lt, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { profiles, sessions, users } from "@/lib/db/schema";
import { Permission, UserRole, hasPermission } from "@/lib/auth-roles";
import { SESSION_COOKIE, SESSION_DURATION_MS, createOpaqueToken, hashSessionToken, newId, sessionCookieOptions } from "@/lib/auth-core";

export type SessionUser = {
  id: string;
  email: string;
  role: Exclude<UserRole, "guest">;
  displayName: string;
};

export async function createSession(userId: string) {
  const token = createOpaqueToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
  const store = await cookies();
  const previousToken = store.get(SESSION_COOKIE)?.value;
  db.transaction((tx) => {
    if (previousToken) {
      tx.update(sessions).set({ revokedAt: now }).where(and(eq(sessions.tokenHash, hashSessionToken(previousToken)), isNull(sessions.revokedAt))).run();
    }
    tx.delete(sessions).where(or(
      lt(sessions.expiresAt, now),
      lt(sessions.revokedAt, new Date(now.getTime() - 30 * 24 * 3_600_000)),
    )).run();
    tx.insert(sessions).values({
      id: newId(), tokenHash: hashSessionToken(token), userId, createdAt: now, expiresAt,
    }).run();
    const excess = tx.select({ id: sessions.id }).from(sessions).where(and(
      eq(sessions.userId, userId), isNull(sessions.revokedAt), gt(sessions.expiresAt, now),
    )).orderBy(desc(sessions.createdAt)).all().slice(5);
    for (const row of excess) tx.update(sessions).set({ revokedAt: now }).where(eq(sessions.id, row.id)).run();
  });
  store.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt, process.env.NODE_ENV === "production"));
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.tokenHash, hashSessionToken(token)), isNull(sessions.revokedAt))).run();
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db.select({
    id: users.id,
    email: users.email,
    role: users.role,
    displayName: profiles.displayName,
  }).from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(profiles, eq(profiles.userId, users.id))
    .where(and(
      eq(sessions.tokenHash, hashSessionToken(token)),
      isNull(sessions.revokedAt),
      gt(sessions.expiresAt, new Date()),
      isNull(users.disabledAt),
    )).get();
  return row ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!hasPermission(user.role, permission)) redirect("/");
  return user;
}
