// DEVTOOLS: audit/cleanup explicit pentru date tehnice M8; nu sterge intrebarile utilizatorilor.
import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import path from "node:path";

const envFile = path.resolve(process.cwd(), ".env.local");
if (existsSync(envFile)) (process as typeof process & { loadEnvFile(file: string): void }).loadEnvFile(envFile);

const apply = process.argv.includes("--apply");
const now = Date.now();
const analyticsCutoff = now - 90 * 24 * 3_600_000;
const revokedCutoff = now - 30 * 24 * 3_600_000;
const rateCutoff = now - 48 * 3_600_000;
const databasePath = path.resolve(process.cwd(), process.env.PHILOGUIDE_DATABASE_PATH ?? "./data/philoguide.sqlite");
const sqlite = new Database(databasePath);

const counts = {
  analytics: (sqlite.prepare("SELECT count(*) AS value FROM analytics_events WHERE occurred_at < ?").get(analyticsCutoff) as { value: number }).value,
  sessions: (sqlite.prepare("SELECT count(*) AS value FROM sessions WHERE expires_at < ? OR (revoked_at IS NOT NULL AND revoked_at < ?)").get(now, revokedCutoff) as { value: number }).value,
  rateBuckets: (sqlite.prepare("SELECT count(*) AS value FROM rate_limit_buckets WHERE updated_at_ms < ?").get(rateCutoff) as { value: number }).value,
};

if (apply) sqlite.transaction(() => {
  sqlite.prepare("DELETE FROM analytics_events WHERE occurred_at < ?").run(analyticsCutoff);
  sqlite.prepare("DELETE FROM sessions WHERE expires_at < ? OR (revoked_at IS NOT NULL AND revoked_at < ?)").run(now, revokedCutoff);
  sqlite.prepare("DELETE FROM rate_limit_buckets WHERE updated_at_ms < ?").run(rateCutoff);
})();

sqlite.close();
console.log(`DEVTOOLS: retention ${apply ? "APPLY" : "DRY-RUN"}: analytics=${counts.analytics}, sessions=${counts.sessions}, rateBuckets=${counts.rateBuckets}. Intrebarile nu sunt sterse.`);
