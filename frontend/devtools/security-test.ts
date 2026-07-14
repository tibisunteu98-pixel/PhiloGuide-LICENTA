// DEVTOOLS: verificari M8 izolate pentru guards, cote, constrangeri si configuratia release.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { NextRequest } from "next/server";
import { enforceRateLimitsWithDatabase, hashRateIdentity, networkIdentityFromHeaders } from "../src/lib/rate-limit-core";
import { guardJsonRequest, hasOnlyKeys, isSameOriginRequest } from "../src/lib/request-guard";
import { enhanceTranslation } from "../src/lib/cloud-translation";
import type { AnalysisResponse } from "../src/lib/analysis-types";

const root = process.cwd();
const outboundPath = "src/app/out/books/[sourceId]/route.ts";

async function main() {
  process.env.PHILOGUIDE_RATE_LIMIT_SECRET = "DEVTOOLS-only-secret-at-least-32-bytes";
  const folder = await mkdtemp(path.join(tmpdir(), "philoguide-m8-"));
  const sqlite = new Database(path.join(folder, "security.sqlite"));
  sqlite.pragma("foreign_keys = ON");
  migrate(drizzle(sqlite), { migrationsFolder: path.join(root, "drizzle") });

  const rule = { scope: "test", identity: "203.0.113.9", limit: 2, windowMs: 60_000 };
  assert.equal(enforceRateLimitsWithDatabase(sqlite, [rule], 10_000).allowed, true);
  assert.equal(enforceRateLimitsWithDatabase(sqlite, [rule], 10_001).allowed, true);
  const blocked = enforceRateLimitsWithDatabase(sqlite, [rule], 10_002);
  assert.equal(blocked.allowed, false);
  assert(blocked.retryAfterSeconds > 0);
  assert.equal(enforceRateLimitsWithDatabase(sqlite, [rule], 60_001).allowed, true, "fereastra trebuie resetata atomic");
  const storedKey = (sqlite.prepare("SELECT bucket_key FROM rate_limit_buckets").get() as { bucket_key: string }).bucket_key;
  assert(!storedKey.includes(rule.identity), "IP-ul brut nu trebuie stocat");
  assert.match(hashRateIdentity("identity"), /^[0-9a-f]{64}$/);

  assert.equal(networkIdentityFromHeaders(new Headers({ "x-forwarded-for": "198.51.100.1" })), "direct:shared");
  process.env.PHILOGUIDE_TRUST_PROXY = "true";
  assert.equal(networkIdentityFromHeaders(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" })), "proxy:198.51.100.1");
  process.env.PHILOGUIDE_TRUST_PROXY = "false";

  const valid = new NextRequest("http://localhost/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost", host: "localhost" },
    body: JSON.stringify({ thought: "Test" }),
  });
  const validGuard = await guardJsonRequest(valid, 8192);
  assert(validGuard.ok);
  assert(hasOnlyKeys(validGuard.body, ["thought"]));
  assert(!hasOnlyKeys({ thought: "Test", userId: "spoof" }, ["thought"]));

  const wrongType = await guardJsonRequest(new NextRequest("http://localhost/api/analyze", {
    method: "POST", headers: { "content-type": "text/plain" }, body: "{}",
  }), 8192);
  assert(!wrongType.ok && wrongType.response.status === 415);
  const tooLarge = await guardJsonRequest(new NextRequest("http://localhost/api/analyze", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ thought: "x".repeat(9000) }),
  }), 8192);
  assert(!tooLarge.ok && tooLarge.response.status === 413);
  const malformed = await guardJsonRequest(new NextRequest("http://localhost/api/analyze", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{",
  }), 8192);
  assert(!malformed.ok && malformed.response.status === 400);
  assert.equal(isSameOriginRequest(new NextRequest("https://philoguide.test/api/analyze", {
    method: "POST", headers: { origin: "https://evil.test", host: "philoguide.test" },
  })), false);

  assert.throws(() => sqlite.prepare("INSERT INTO recommendation_run_books (run_id, source_id, position) VALUES ('missing','book',3)").run());
  assert.throws(() => sqlite.prepare("INSERT INTO analytics_events (id,event_key,type,direction,occurred_at) VALUES ('x','x','page_view','invalid',0)").run());

  const outboundSource = readFileSync(path.join(root, outboundPath), "utf8");
  assert.match(outboundSource, /resolveOutbound\(/);
  assert.match(outboundSource, /NextResponse\.redirect\(outbound\.url, 303\)/);
  let ignored = true;
  try {
    execFileSync("git", ["check-ignore", "-q", "--no-index", `frontend/${outboundPath}`], { cwd: path.dirname(root) });
  } catch {
    ignored = false;
  }
  assert.equal(ignored, false, "ruta outbound nu trebuie sa fie ascunsa de .gitignore");
  const trackedRoute = execFileSync(
    "git",
    ["ls-files", "--error-unmatch", "--", `:(literal)frontend/${outboundPath}`],
    { cwd: path.dirname(root), encoding: "utf8" },
  ).trim();
  assert.equal(trackedRoute, `frontend/${outboundPath}`, "ruta outbound trebuie sa fie tracked in release");

  const pageSource = readFileSync(path.join(root, "src/app/page.tsx"), "utf8");
  assert.match(pageSource, /NEXT_PUBLIC_SHOW_SMS_DEBUG === "true"/);
  assert.match(pageSource, /hasPermission\(role, "admin:dashboard:read"\)/);
  const authSource = readFileSync(path.join(root, "src/app/auth-actions.ts"), "utf8");
  assert.match(authSource, /DUMMY_PASSWORD_HASH/);

  const analysis = {
    original: "Test", category: "Test", categoryReason: "Test", confidence: 1,
    directionScores: [], semanticConcepts: [], semanticConflicts: [], semanticPath: [],
    intent: "explore", intentReason: "Test", clarificationCandidates: [], translation: "Local", sources: [],
  } as unknown as AnalysisResponse;
  const oversizedProvider = JSON.stringify({ choices: [{ message: { content: "x".repeat(33 * 1024) } }] });
  const fallback = await enhanceTranslation(analysis, {
    apiKey: "DEVTOOLS", fetchImpl: (async () => new Response(oversizedProvider)) as typeof fetch,
  });
  assert.equal(fallback, analysis, "raspunsul provider supradimensionat trebuie respins atomic");

  sqlite.close();
  await rm(folder, { recursive: true, force: true });
  console.log("DEVTOOLS: M8 security PASS (guards, rate limit, HMAC, proxy trust, DB checks, outbound, UI flags si provider cap). ");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
