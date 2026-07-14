// DEVTOOLS: teste M6 pe DB temporara izolata; nu atinge baza demo.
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
import { profiles, recommendationHistory, recommendationRunBooks, recommendationRuns, userBooks, users } from "../src/lib/db/schema";
import { newId } from "../src/lib/auth-core";
import { countFinalRecommendationsToday, getLocalDayRange, removeUserBook, saveFinalRecommendation, setUserBookStatus } from "../src/lib/recommendation-store";
import { isFinalAnalysis } from "../src/lib/analysis-finality";

const folder = mkdtempSync(path.join(tmpdir(), "philoguide-m6-"));
const sqlite = new Database(path.join(folder, "test.sqlite"));
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

function addUser(email: string) {
  const id = newId();
  const now = new Date();
  db.insert(users).values({ id, email, emailNormalized: email, passwordHash: hashSync("Test-pass-123", 4), role: "user", createdAt: now, updatedAt: now }).run();
  db.insert(profiles).values({ userId: id, displayName: email, createdAt: now, updatedAt: now }).run();
  return id;
}

try {
  migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  const userA = addUser("a@example.ro");
  const userB = addUser("b@example.ro");
  const first = new Date("2026-07-14T10:00:00Z");
  const summerDay = getLocalDayRange(new Date("2026-07-14T12:00:00Z"));
  assert.equal(summerDay.start.toISOString(), "2026-07-13T21:00:00.000Z", "Bucuresti: inceput zi vara incorect");
  assert.equal(summerDay.end.toISOString(), "2026-07-14T21:00:00.000Z", "Bucuresti: sfarsit zi vara incorect");
  const winterDay = getLocalDayRange(new Date("2026-01-14T12:00:00Z"));
  assert.equal(winterDay.start.toISOString(), "2026-01-13T22:00:00.000Z", "Bucuresti: inceput zi iarna incorect");
  assert.equal(isFinalAnalysis({ finalize: false, confirmed: false, clarificationCount: 2 }), false, "raspunsul intermediar nu este final");
  assert.equal(isFinalAnalysis({ finalize: false, confirmed: false, clarificationCount: 0 }), true, "analiza fara clarificare este finala");
  assert.equal(isFinalAnalysis({ finalize: false, confirmed: true, clarificationCount: 2 }), true, "raspunsul Da este final");
  assert.equal(isFinalAnalysis({ finalize: true, confirmed: false, clarificationCount: 2 }), true, "toate raspunsurile Nu finalizeaza");

  const saved = saveFinalRecommendation(db, { userId: userA, requestId: "11111111-1111-4111-8111-111111111111", question: "Prima intrebare?", sourceIds: ["book-a", "book-b"], now: first });
  assert.equal(saved.inserted, true);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.userId, userA)).all().length, 1);
  assert.equal(db.select().from(recommendationRunBooks).all().length, 2);

  const retry = saveFinalRecommendation(db, { userId: userA, requestId: "11111111-1111-4111-8111-111111111111", question: "Nu trebuie salvata", sourceIds: ["book-c"] });
  assert.equal(retry.inserted, false);
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.userId, userA)).all().length, 1);
  assert.equal(db.select().from(recommendationHistory).where(eq(recommendationHistory.userId, userA)).all().length, 2);

  saveFinalRecommendation(db, { userId: userA, requestId: "22222222-2222-4222-8222-222222222222", question: "A doua intrebare?", sourceIds: ["book-a", "book-c"], now: new Date(first.getTime() + 1000) });
  saveFinalRecommendation(db, { userId: userB, requestId: "66666666-6666-4666-8666-666666666666", question: "Intrebarea B in aceeasi zi", sourceIds: ["book-z"], now: new Date(first.getTime() + 2000) });
  assert.equal(countFinalRecommendationsToday(db, userA, first), 2, "contorul zilnic userA trebuie sa includa numai run-urile sale");
  assert.equal(countFinalRecommendationsToday(db, userB, first), 1, "contorul zilnic userB trebuie izolat de userA");
  const historyA = db.select().from(recommendationHistory).where(and(eq(recommendationHistory.userId, userA), eq(recommendationHistory.sourceId, "book-a"))).get();
  assert.equal(historyA?.firstQuestion, "Prima intrebare?");
  assert.equal(db.select().from(recommendationHistory).where(eq(recommendationHistory.userId, userA)).all().length, 3);

  saveFinalRecommendation(db, { userId: userA, requestId: "33333333-3333-4333-8333-333333333333", question: "Fara surse", sourceIds: [] });
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.userId, userA)).all().length, 3);

  assert.throws(() => saveFinalRecommendation(db, { userId: userA, requestId: "44444444-4444-4444-8444-444444444444", question: "Rollback", sourceIds: ["book-x", "book-x"] }));
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.requestId, "44444444-4444-4444-8444-444444444444")).get(), undefined);
  assert.equal(db.select().from(recommendationHistory).where(eq(recommendationHistory.sourceId, "book-x")).get(), undefined);

  setUserBookStatus(db, { userId: userA, sourceId: "book-a", status: "want_to_read" });
  setUserBookStatus(db, { userId: userA, sourceId: "book-a", status: "read" });
  assert.equal(db.select().from(userBooks).where(and(eq(userBooks.userId, userA), eq(userBooks.sourceId, "book-a"))).get()?.status, "read");
  setUserBookStatus(db, { userId: userB, sourceId: "book-a", status: "want_to_read" });
  removeUserBook(db, userA, "book-a");
  assert.equal(db.select().from(userBooks).where(and(eq(userBooks.userId, userA), eq(userBooks.sourceId, "book-a"))).get(), undefined);
  assert.equal(db.select().from(recommendationHistory).where(and(eq(recommendationHistory.userId, userA), eq(recommendationHistory.sourceId, "book-a"))).get()?.firstQuestion, "Prima intrebare?");
  assert.equal(db.select().from(userBooks).where(and(eq(userBooks.userId, userB), eq(userBooks.sourceId, "book-a"))).get()?.status, "want_to_read");

  saveFinalRecommendation(db, { userId: userB, requestId: "55555555-5555-4555-8555-555555555555", question: "Intrebarea B", sourceIds: ["book-a"] });
  assert.equal(db.select().from(recommendationHistory).where(and(eq(recommendationHistory.userId, userB), eq(recommendationHistory.sourceId, "book-a"))).get()?.firstQuestion, "Intrebarea B");
  db.delete(users).where(eq(users.id, userA)).run();
  assert.equal(db.select().from(recommendationRuns).where(eq(recommendationRuns.userId, userA)).all().length, 0);
  assert.equal(db.select().from(recommendationHistory).where(eq(recommendationHistory.userId, userA)).all().length, 0);

  const legacy = new Database(path.join(folder, "legacy.sqlite"));
  legacy.pragma("foreign_keys = ON");
  const migrationSql = (name: string) => readFileSync(path.resolve(process.cwd(), "drizzle", name), "utf8").replaceAll("--> statement-breakpoint", "");
  legacy.exec(migrationSql("0000_cloudy_caretaker.sql"));
  legacy.prepare("INSERT INTO users (id,email,email_normalized,password_hash,role,created_at,updated_at) VALUES (?,?,?,?,?,?,?)").run("legacy-user", "legacy@example.ro", "legacy@example.ro", "hash", "user", 1, 1);
  legacy.prepare("INSERT INTO recommendation_runs (id,user_id,first_question,created_at) VALUES (?,?,?,?)").run("legacy-run", "legacy-user", "Legacy?", 1);
  legacy.prepare("INSERT INTO recommendation_run_books (run_id,source_id,position) VALUES (?,?,?)").run("legacy-run", "book-legacy", 0);
  legacy.exec(migrationSql("0001_bent_reptil.sql"));
  assert.equal((legacy.prepare("SELECT request_id FROM recommendation_runs WHERE id = ?").get("legacy-run") as { request_id: string }).request_id, "legacy-legacy-run");
  assert.equal((legacy.prepare("SELECT count(*) AS count FROM recommendation_run_books WHERE run_id = ?").get("legacy-run") as { count: number }).count, 1);
  legacy.close();
  console.log("DEVTOOLS: M6 PASS (final, retry, tranzactie, deduplicare, prima intrebare, status, eliminare, izolare, FK). ");
} finally {
  sqlite.close();
  rmSync(folder, { recursive: true, force: true });
}
