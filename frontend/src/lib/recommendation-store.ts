import { and, eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/lib/db/schema";
import { recommendationHistory, recommendationRunBooks, recommendationRuns, userBooks } from "@/lib/db/schema";
import { newId } from "@/lib/auth-core";

export type BookStatus = "want_to_read" | "read";

export function saveFinalRecommendation(
  database: BetterSQLite3Database<typeof schema>,
  input: { userId: string; requestId: string; question: string; sourceIds: string[]; now?: Date },
) {
  const now = input.now ?? new Date();
  return database.transaction((tx) => {
    const runId = newId();
    const inserted = tx.insert(recommendationRuns).values({
      id: runId,
      userId: input.userId,
      requestId: input.requestId,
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
    return { inserted: true, runId };
  });
}

export function setUserBookStatus(
  database: BetterSQLite3Database<typeof schema>,
  input: { userId: string; sourceId: string; status: BookStatus; now?: Date },
) {
  const now = input.now ?? new Date();
  database.insert(userBooks).values({
    id: newId(), userId: input.userId, sourceId: input.sourceId, status: input.status, firstRecommendedAt: now, updatedAt: now,
  }).onConflictDoUpdate({
    target: [userBooks.userId, userBooks.sourceId],
    set: { status: input.status, updatedAt: now },
  }).run();
}

export function removeUserBook(database: BetterSQLite3Database<typeof schema>, userId: string, sourceId: string) {
  database.delete(userBooks).where(and(eq(userBooks.userId, userId), eq(userBooks.sourceId, sourceId))).run();
}
