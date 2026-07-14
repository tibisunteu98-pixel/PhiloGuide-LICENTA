import { and, eq, gte, lt } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/lib/db/schema";
import { analyticsEvents, recommendationHistory, recommendationRunBooks, recommendationRuns, userBooks } from "@/lib/db/schema";
import { newId } from "@/lib/auth-core";

export type BookStatus = "want_to_read" | "read";

function timeZoneOffsetMs(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const representedAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );
  return representedAsUtc - Math.floor(date.getTime() / 1000) * 1000;
}

function zonedMidnightUtc(year: number, month: number, day: number, timeZone: string) {
  const guess = new Date(Date.UTC(year, month - 1, day));
  let result = new Date(guess.getTime() - timeZoneOffsetMs(guess, timeZone));
  result = new Date(guess.getTime() - timeZoneOffsetMs(result, timeZone));
  return result;
}

export function getLocalDayRange(now = new Date(), timeZone = "Europe/Bucharest") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const year = Number(values.year);
  const month = Number(values.month);
  const day = Number(values.day);
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
  return {
    start: zonedMidnightUtc(year, month, day, timeZone),
    end: zonedMidnightUtc(
      nextDate.getUTCFullYear(),
      nextDate.getUTCMonth() + 1,
      nextDate.getUTCDate(),
      timeZone,
    ),
  };
}

export function countFinalRecommendationsToday(
  database: BetterSQLite3Database<typeof schema>,
  userId: string,
  now = new Date(),
) {
  const { start, end } = getLocalDayRange(now);
  return database
    .select({ id: recommendationRuns.id })
    .from(recommendationRuns)
    .where(and(
      eq(recommendationRuns.userId, userId),
      gte(recommendationRuns.createdAt, start),
      lt(recommendationRuns.createdAt, end),
    ))
    .all().length;
}

export function saveFinalRecommendation(
  database: BetterSQLite3Database<typeof schema>,
  input: { userId: string; requestId: string; question: string; sourceIds: string[]; direction?: typeof recommendationRuns.$inferInsert.direction; analyticsIdentityHash?: string; now?: Date },
) {
  const now = input.now ?? new Date();
  return database.transaction((tx) => {
    const runId = newId();
    const inserted = tx.insert(recommendationRuns).values({
      id: runId,
      userId: input.userId,
      requestId: input.requestId,
      direction: input.direction,
      firstQuestion: input.question,
      createdAt: now,
    }).onConflictDoNothing({
      target: [recommendationRuns.userId, recommendationRuns.requestId],
    }).returning({ id: recommendationRuns.id }).get();
    if (!inserted) return { inserted: false, runId: null };

    if (input.sourceIds.length > 0) {
      tx.insert(recommendationRunBooks).values(input.sourceIds.map((sourceId, position) => ({ runId, sourceId, position }))).run();
      for (const sourceId of input.sourceIds) {
        tx.insert(recommendationHistory).values({
          id: newId(), userId: input.userId, sourceId, firstQuestion: input.question, firstRecommendedAt: now,
        }).onConflictDoNothing({
          target: [recommendationHistory.userId, recommendationHistory.sourceId],
        }).run();
      }
    }
    if (input.analyticsIdentityHash) {
      tx.insert(analyticsEvents).values({
        id: newId(), eventKey: `analysis:${input.analyticsIdentityHash}:${input.requestId}`, type: "analysis_finalized",
        userId: input.userId, anonymousIdHash: input.analyticsIdentityHash, requestId: input.requestId,
        direction: input.direction, recommendationCount: input.sourceIds.length, occurredAt: now,
      }).onConflictDoNothing({ target: analyticsEvents.eventKey }).run();
    }
    return { inserted: true, runId };
  });
}

export function setUserBookStatus(
  database: BetterSQLite3Database<typeof schema>,
  input: { userId: string; sourceId: string; status: BookStatus; now?: Date },
) {
  const now = input.now ?? new Date();
  return database.transaction((tx) => {
    const existing = tx.select({ status: userBooks.status }).from(userBooks).where(and(eq(userBooks.userId, input.userId), eq(userBooks.sourceId, input.sourceId))).get();
    if (existing?.status === input.status) return false;
    tx.insert(userBooks).values({
      id: newId(), userId: input.userId, sourceId: input.sourceId, status: input.status, firstRecommendedAt: now, updatedAt: now,
    }).onConflictDoUpdate({
      target: [userBooks.userId, userBooks.sourceId],
      set: { status: input.status, updatedAt: now },
    }).run();
    tx.insert(analyticsEvents).values({ id: newId(), eventKey: `status:${newId()}`, type: "book_status_changed", userId: input.userId, sourceId: input.sourceId, bookStatus: input.status, occurredAt: now }).run();
    return true;
  });
}

export function removeUserBook(database: BetterSQLite3Database<typeof schema>, userId: string, sourceId: string) {
  return database.transaction((tx) => {
    const deleted = tx.delete(userBooks).where(and(eq(userBooks.userId, userId), eq(userBooks.sourceId, sourceId))).returning({ id: userBooks.id }).get();
    if (!deleted) return false;
    tx.insert(analyticsEvents).values({ id: newId(), eventKey: `remove:${newId()}`, type: "book_removed", userId, sourceId, occurredAt: new Date() }).run();
    return true;
  });
}
