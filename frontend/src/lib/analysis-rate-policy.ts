import type { RateLimitRule } from "@/lib/rate-limit-core";

export function analysisGeneralRules(authenticated: boolean, identity: string): RateLimitRule[] {
  return authenticated ? [
    { scope: "analyze-user-minute", identity, limit: 48, windowMs: 60_000 },
    { scope: "analyze-user-hour", identity, limit: 320, windowMs: 3_600_000 },
  ] : [
    { scope: "analyze-guest-minute", identity, limit: 24, windowMs: 60_000 },
    { scope: "analyze-guest-hour", identity, limit: 80, windowMs: 3_600_000 },
  ];
}

export function analysisAiRules(authenticated: boolean, identity: string): RateLimitRule[] {
  return authenticated ? [
    { scope: "ai-user-10m", identity, limit: 24, windowMs: 10 * 60_000 },
    { scope: "ai-user-day", identity, limit: 60, windowMs: 24 * 3_600_000 },
  ] : [
    { scope: "ai-guest-10m", identity, limit: 6, windowMs: 10 * 60_000 },
    { scope: "ai-guest-day", identity, limit: 15, windowMs: 24 * 3_600_000 },
  ];
}
