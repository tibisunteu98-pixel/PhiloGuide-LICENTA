import { createHmac, randomBytes } from "node:crypto";
import type Database from "better-sqlite3";

export type RateLimitRule = {
  scope: string;
  identity: string;
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
  scope?: string;
};

const runtimeState = globalThis as typeof globalThis & {
  philoRateSecret?: string;
  philoRateCleanupAt?: number;
};

function rateSecret() {
  const configured = process.env.PHILOGUIDE_RATE_LIMIT_SECRET;
  if (configured && Buffer.byteLength(configured, "utf8") >= 32) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("PHILOGUIDE_RATE_LIMIT_SECRET must contain at least 32 bytes in production.");
  }
  runtimeState.philoRateSecret ??= randomBytes(32).toString("hex");
  return runtimeState.philoRateSecret;
}

export function hashRateIdentity(identity: string) {
  return createHmac("sha256", rateSecret()).update(identity).digest("hex");
}

export function networkIdentityFromHeaders(headers: Headers) {
  if (process.env.PHILOGUIDE_TRUST_PROXY === "true") {
    const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const real = headers.get("x-real-ip")?.trim();
    if (forwarded || real) return `proxy:${forwarded ?? real}`;
  }
  return "direct:shared";
}

function consumeRule(database: Database.Database, rule: RateLimitRule, nowMs: number) {
  const windowStart = Math.floor(nowMs / rule.windowMs) * rule.windowMs;
  const bucketKey = `${rule.scope}:${rule.windowMs}:${hashRateIdentity(rule.identity)}`;
  const row = database.prepare(`
    INSERT INTO rate_limit_buckets (bucket_key, window_start_ms, count, updated_at_ms)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(bucket_key) DO UPDATE SET
      count = CASE WHEN window_start_ms = excluded.window_start_ms THEN count + 1 ELSE 1 END,
      window_start_ms = excluded.window_start_ms,
      updated_at_ms = excluded.updated_at_ms
    RETURNING count
  `).get(bucketKey, windowStart, nowMs) as { count: number };
  return {
    allowed: row.count <= rule.limit,
    retryAfterSeconds: Math.max(1, Math.ceil((windowStart + rule.windowMs - nowMs) / 1000)),
  };
}

export function enforceRateLimitsWithDatabase(
  database: Database.Database,
  rules: RateLimitRule[],
  nowMs = Date.now(),
): RateLimitResult {
  const result = database.transaction(() => {
    for (const rule of rules) {
      const consumed = consumeRule(database, rule, nowMs);
      if (!consumed.allowed) return { ...consumed, scope: rule.scope };
    }
    return { allowed: true, retryAfterSeconds: 0 };
  })();

  if (!runtimeState.philoRateCleanupAt || nowMs - runtimeState.philoRateCleanupAt >= 3_600_000) {
    database.prepare("DELETE FROM rate_limit_buckets WHERE updated_at_ms < ?").run(nowMs - 48 * 3_600_000);
    runtimeState.philoRateCleanupAt = nowMs;
  }
  return result;
}
