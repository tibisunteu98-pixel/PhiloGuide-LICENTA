import { sqlite } from "@/lib/db/client";
import {
  enforceRateLimitsWithDatabase,
  type RateLimitResult,
  type RateLimitRule,
} from "@/lib/rate-limit-core";

export { hashRateIdentity, networkIdentityFromHeaders } from "@/lib/rate-limit-core";
export type { RateLimitResult, RateLimitRule } from "@/lib/rate-limit-core";

export function enforceRateLimits(rules: RateLimitRule[]): RateLimitResult {
  return enforceRateLimitsWithDatabase(sqlite, rules);
}
