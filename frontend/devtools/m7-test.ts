// DEVTOOLS: teste M7 pe DB temporara izolata; nu atinge baza demo.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { hashSync } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../src/lib/db/schema";
import { analyticsEvents, profiles, recommendationHistory, recommendationRuns, userBooks, users } from "../src/lib/db/schema";
import { newId } from "../src/lib/auth-core";
import { parsePageView, resolveOutbound } from "../src/lib/analytics-contract";
import { recordAnalyticsEvent } from "../src/lib/analytics-store";
import { getAdminReport, reportPeriod } from "../src/lib/admin-report";
import { removeUserBook, saveFinalRecommendation, setUserBookStatus } from "../src/lib/recommendation-store";
import { backfillLegacyDirections } from "./direction-backfill";

const folder = mkdtempSync(path.join(tmpdir(), "philoguide-m7-"));
const sqlite = new Database(path.join(folder, "test.sqlite"));
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

function addUser(email: string, createdAt: Date) {
  const id = newId();
  db.insert(users).values({ id, email, emailNormalized: email, passwordHash: hashSync("Test-pass-123", 4), role: "user", createdAt, updatedAt: createdAt }).run();
  db.insert(profiles).values({ userId: id, displayName: email, createdAt, updatedAt: createdAt }).run();
  return id;
}

try {
  migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  const now = new Date("2026-07-14T12:00:00Z");
  const period = reportPeriod("7d", now);
  assert.equal(getAdminReport(db, period).totalAccounts, 0, "DB goala trebuie raportata fara crash");
  assert.equal(reportPeriod("invalid", now).key, "30d");
  assert.equal(parsePageView({ route: "/", viewId: "11111111-1111-4111-8111-111111111111" })?.route, "/");
  assert.equal(parsePageView({ route: "/secret", viewId: "11111111-1111-4111-8111-111111111111" }), null);
  assert.equal(parsePageView({ route: "/", viewId: "11111111-1111-4111-8111-111111111111", userId: "spoof" }), null);
  const outbound = resolveOutbound("existentialism-myth-sisyphus", "analysis");
  assert(outbound?.url.startsWith("https://"));
  assert.equal(resolveOutbound("missing", "analysis"), null);
  assert.equal(resolveOutbound("existentialism-myth-sisyphus", "affiliate"), null);

  const userA = addUser("a@example.ro", new Date(period.from.getTime() + 1));
  const userB = addUser("b@example.ro", new Date(period.from.getTime() - 1));
  const identity = "a".repeat(64);
  const run = saveFinalRecommendation(db, { userId: userA, requestId: "22222222-2222-4222-8222-222222222222", question: "Textul nu intra in analytics", sourceIds: ["existentialism-myth-sisyphus", "missing-legacy-source"], direction: "existentialism_absurd", analyticsIdentityHash: identity, now: new Date(period.from.getTime() + 2) });
  assert.equal(run.inserted, true);
  assert.equal(saveFinalRecommendation(db, { userId: userA, requestId: "22222222-2222-4222-8222-222222222222", question: "Retry", sourceIds: [], direction: "stoicism", analyticsIdentityHash: identity }).inserted, false);
  assert.equal(db.select().from(analyticsEvents).where(eq(analyticsEvents.type, "analysis_finalized")).all().length, 1);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.userId, userA)).get()?.direction, "existentialism_absurd");

  recordAnalyticsEvent(db, { eventKey: "analysis:guest:req", type: "analysis_finalized", anonymousIdHash: "b".repeat(64), requestId: "guest-req", recommendationCount: 0, occurredAt: new Date(period.from.getTime() + 3) });
  assert.equal(recordAnalyticsEvent(db, { eventKey: "analysis:guest:req", type: "analysis_finalized", anonymousIdHash: "b".repeat(64), requestId: "guest-req", recommendationCount: 0 }) , undefined, "retry guest trebuie deduplicat");
  recordAnalyticsEvent(db, { eventKey: "page:from", type: "page_view", anonymousIdHash: identity, route: "/", occurredAt: period.from });
  recordAnalyticsEvent(db, { eventKey: "page:to", type: "page_view", anonymousIdHash: identity, route: "/", occurredAt: period.to });
  recordAnalyticsEvent(db, { eventKey: "out:1", type: "outbound_book_open", anonymousIdHash: identity, sourceId: "existentialism-myth-sisyphus", context: "analysis", occurredAt: new Date(period.from.getTime() + 4) });

  setUserBookStatus(db, { userId: userA, sourceId: "existentialism-myth-sisyphus", status: "want_to_read", now: new Date(period.from.getTime() + 5) });
  setUserBookStatus(db, { userId: userA, sourceId: "existentialism-myth-sisyphus", status: "read", now: new Date(period.from.getTime() + 6) });
  assert.equal(db.select().from(userBooks).where(eq(userBooks.userId, userA)).get()?.status, "read");
  const statusEventCount = db.select().from(analyticsEvents).where(eq(analyticsEvents.type, "book_status_changed")).all().length;
  assert.equal(setUserBookStatus(db, { userId: userA, sourceId: "existentialism-myth-sisyphus", status: "read" }), false);
  assert.equal(db.select().from(analyticsEvents).where(eq(analyticsEvents.type, "book_status_changed")).all().length, statusEventCount, "aceeasi stare nu creeaza event fals");
  removeUserBook(db, userA, "existentialism-myth-sisyphus");
  assert(db.select().from(recommendationHistory).where(and(eq(recommendationHistory.userId, userA), eq(recommendationHistory.sourceId, "existentialism-myth-sisyphus"))).get(), "istoricul ramane dupa remove");

  sqlite.exec("CREATE TRIGGER fail_status_event BEFORE INSERT ON analytics_events WHEN NEW.type='book_status_changed' BEGIN SELECT RAISE(ABORT, 'event fail'); END;");
  assert.throws(() => setUserBookStatus(db, { userId: userA, sourceId: "rollback-book", status: "read" }));
  assert.equal(db.select().from(userBooks).where(and(eq(userBooks.userId, userA), eq(userBooks.sourceId, "rollback-book"))).get(), undefined, "status mutation trebuie rollback daca eventul esueaza");
  sqlite.exec("DROP TRIGGER fail_status_event");

  recordAnalyticsEvent(db, { eventKey: "user-b-event", type: "page_view", userId: userB, anonymousIdHash: identity, route: "/profile" });
  db.delete(users).where(eq(users.id, userB)).run();
  assert.equal(db.select().from(analyticsEvents).where(eq(analyticsEvents.eventKey, "user-b-event")).get()?.userId, null, "analytics pastreaza agregatul anonimizat la stergerea userului");

  const report = getAdminReport(db, period);
  assert.equal(report.totalAccounts, 1);
  assert.equal(report.accountsCreated, 1);
  assert.equal(report.authenticatedFinalAnalyses, 1);
  assert.equal(report.totalFinalAnalyses, 2);
  assert.equal(report.generatedRecommendations, 2);
  assert.equal(report.outboundOpens, 1);
  assert.equal(report.pageViews.find((item) => item.route === "/")?.value, 1, "from inclus, to exclus");
  assert(report.topBooks.some((item) => item.sourceId === "missing-legacy-source"), "sursa disparuta ramane raportabila prin ID");

  const legacyRunId = newId();
  db.insert(recommendationRuns).values({ id: legacyRunId, userId: userA, requestId: "legacy-direction", firstQuestion: "Legacy", createdAt: now }).run();
  sqlite.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run(legacyRunId, "stoicism-epictetus-discourses", 0);
  assert.equal(backfillLegacyDirections(db), 1);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.id, legacyRunId)).get()?.direction, "stoicism");
  const unresolvedRunId = newId();
  db.insert(recommendationRuns).values({ id: unresolvedRunId, userId: userA, requestId: "legacy-unknown", firstQuestion: "Legacy", createdAt: now }).run();
  sqlite.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run(unresolvedRunId, "catalog-missing", 0);
  assert.equal(backfillLegacyDirections(db), 0);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.id, unresolvedRunId)).get()?.direction, null);

  const geRun = saveFinalRecommendation(db, { userId: userA, requestId: "general-ethics-run", question: "GE", sourceIds: ["general-ethics-blackburn-ethics-vsi"], direction: "general_ethics", analyticsIdentityHash: identity, now });
  assert.equal(geRun.inserted, true);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.id, geRun.runId!)).get()?.direction, "general_ethics");
  assert.equal(db.select().from(analyticsEvents).where(and(eq(analyticsEvents.requestId, "general-ethics-run"), eq(analyticsEvents.direction, "general_ethics"))).all().length, 1);
  assert(getAdminReport(db, reportPeriod("all", new Date(now.getTime() + 1))).directions.some((item) => item.direction === "general_ethics" && item.value >= 1), "raportul trebuie sa grupeze GE distinct");

  const geLegacyId = newId();
  db.insert(recommendationRuns).values({ id: geLegacyId, userId: userA, requestId: "legacy-ge", firstQuestion: "Legacy GE", createdAt: now }).run();
  sqlite.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run(geLegacyId, "general-ethics-blackburn-ethics-vsi", 0);
  const generalLegacyId = newId();
  db.insert(recommendationRuns).values({ id: generalLegacyId, userId: userA, requestId: "legacy-general", firstQuestion: "General", createdAt: now }).run();
  sqlite.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run(generalLegacyId, "general-plato-five-dialogues", 0);
  assert.equal(backfillLegacyDirections(db), 1, "numai cartea GE cu direction trebuie dedusa");
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.id, geLegacyId)).get()?.direction, "general_ethics");
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.id, generalLegacyId)).get()?.direction, null, "fallback-ul general fara direction ramane null");
  assert.throws(() => sqlite.prepare("INSERT INTO recommendation_runs (id,user_id,request_id,direction,first_question,created_at) VALUES (?,?,?,?,?,?)").run(newId(), userA, "foreign-direction", "foreign", "x", Date.now()));
  assert.throws(() => sqlite.prepare("INSERT INTO analytics_events (id,event_key,type,direction,occurred_at) VALUES (?,?,?,?,?)").run(newId(), "foreign-event", "analysis_finalized", "foreign", Date.now()));

  const legacy = new Database(path.join(folder, "pre-general-ethics.sqlite"));
  try {
    legacy.pragma("foreign_keys = ON");
    const migrationSql = (name: string) => readFileSync(path.resolve(process.cwd(), "drizzle", name), "utf8").replaceAll("--> statement-breakpoint", "");
    for (const name of ["0000_cloudy_caretaker.sql", "0001_bent_reptil.sql", "0002_gifted_talos.sql", "0003_m8_security.sql"]) legacy.exec(migrationSql(name));
  legacy.prepare("INSERT INTO users (id,email,email_normalized,password_hash,role,created_at,updated_at) VALUES (?,?,?,?,?,?,?)").run("legacy-user", "legacy@example.ro", "legacy@example.ro", "hash", "user", 1, 1);
  legacy.prepare("INSERT INTO profiles (user_id,display_name,created_at,updated_at) VALUES (?,?,?,?)").run("legacy-user", "Legacy", 1, 1);
  legacy.prepare("INSERT INTO sessions (id,token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?,?)").run("legacy-session", "legacy-token", "legacy-user", 999999, 1);
  legacy.prepare("INSERT INTO recommendation_runs (id,user_id,request_id,direction,first_question,created_at) VALUES (?,?,?,?,?,?)").run("legacy-run-ge-migration", "legacy-user", "legacy-request", "stoicism", "Legacy question", 1);
  legacy.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run("legacy-run-ge-migration", "stoicism-epictetus-discourses", 0);
  legacy.prepare("INSERT INTO analytics_events (id,event_key,type,user_id,direction,occurred_at) VALUES (?,?,?,?,?,?)").run("legacy-event", "legacy-event-key", "analysis_finalized", "legacy-user", "stoicism", 1);
  legacy.exec(migrationSql("0004_married_chameleon.sql"));
  assert.equal((legacy.prepare("SELECT count(*) AS value FROM users").get() as { value: number }).value, 1);
  assert.equal((legacy.prepare("SELECT count(*) AS value FROM sessions").get() as { value: number }).value, 1);
  assert.equal((legacy.prepare("SELECT direction FROM recommendation_runs WHERE id='legacy-run-ge-migration'").get() as { direction: string }).direction, "stoicism");
  assert.equal((legacy.prepare("SELECT count(*) AS value FROM recommendation_run_books").get() as { value: number }).value, 1);
  assert.equal((legacy.prepare("SELECT direction FROM analytics_events WHERE id='legacy-event'").get() as { direction: string }).direction, "stoicism");
  legacy.prepare("INSERT INTO recommendation_runs (id,user_id,request_id,direction,first_question,created_at) VALUES (?,?,?,?,?,?)").run("new-ge-run", "legacy-user", "new-ge", "general_ethics", "GE", 2);
  legacy.prepare("INSERT INTO analytics_events (id,event_key,type,user_id,direction,occurred_at) VALUES (?,?,?,?,?,?)").run("new-ge-event", "new-ge-key", "analysis_finalized", "legacy-user", "general_ethics", 2);
  assert.throws(() => legacy.prepare("INSERT INTO analytics_events (id,event_key,type,direction,occurred_at) VALUES (?,?,?,?,?)").run("bad", "bad-key", "analysis_finalized", "foreign", 2));
    assert.equal((legacy.pragma("foreign_key_check") as unknown[]).length, 0);
  } finally {
    legacy.close();
  }

  const columns = sqlite.prepare("PRAGMA table_info(analytics_events)").all() as Array<{ name: string }>;
  for (const forbidden of ["question", "email", "display_name", "ip", "user_agent"]) assert(!columns.some((column) => column.name === forbidden));
  assert.throws(() => recordAnalyticsEvent(db, { eventKey: "bad-count", type: "analysis_finalized", recommendationCount: 4 }));
  console.log("DEVTOOLS: M7 PASS (events reale, guest/user, dedupe, filtre, outbound, telemetrie, tranzactie, anonimizare, legacy si DB goala). ");
} finally {
  sqlite.close();
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
