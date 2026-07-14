import "server-only";

import { cookies } from "next/headers";
import { createOpaqueToken, hashSessionToken } from "@/lib/auth-core";

const VISITOR_COOKIE = "philo_visitor";

export async function getAnalyticsIdentityHash() {
  const store = await cookies();
  let token = store.get(VISITOR_COOKIE)?.value;
  if (!token) {
    token = createOpaqueToken();
    store.set(VISITOR_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
  }
  return hashSessionToken(token);
}
