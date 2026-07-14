import { and, count, countDistinct, desc, eq, gte, isNull, lt, or } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/lib/db/schema";
import { analyticsEvents, recommendationHistory, recommendationRunBooks, recommendationRuns, userBooks, users } from "@/lib/db/schema";

export type ReportRange = "7d" | "30d" | "90d" | "all";
export function reportPeriod(range: string | undefined, now = new Date()) {
  const key: ReportRange = range === "7d" || range === "90d" || range === "all" ? range : "30d";
  const days = key === "7d" ? 7 : key === "90d" ? 90 : key === "30d" ? 30 : null;
  return { key, from: days ? new Date(now.getTime() - days * 86_400_000) : new Date(0), to: now };
}

export function getAdminReport(database: BetterSQLite3Database<typeof schema>, period: ReturnType<typeof reportPeriod>) {
  const between = <T>(column: T) => and(gte(column as never, period.from), lt(column as never, period.to));
  const totalAccounts = database.select({ value: count() }).from(users).get()?.value ?? 0;
  const accountsCreated = database.select({ value: count() }).from(users).where(between(users.createdAt)).get()?.value ?? 0;
  const activeAuthenticatedUsers = database.select({ value: countDistinct(recommendationRuns.userId) }).from(recommendationRuns).where(between(recommendationRuns.createdAt)).get()?.value ?? 0;
  const authenticatedFinalAnalyses = database.select({ value: count() }).from(recommendationRuns).where(between(recommendationRuns.createdAt)).get()?.value ?? 0;
  const totalFinalAnalyses = database.select({ value: count() }).from(analyticsEvents).where(and(eq(analyticsEvents.type, "analysis_finalized"), between(analyticsEvents.occurredAt))).get()?.value ?? 0;
  const generatedRecommendations = database.select({ value: count() }).from(recommendationRunBooks).innerJoin(recommendationRuns, eq(recommendationRunBooks.runId, recommendationRuns.id)).where(between(recommendationRuns.createdAt)).get()?.value ?? 0;
  const newDistinctRecommendations = database.select({ value: count() }).from(recommendationHistory).where(between(recommendationHistory.firstRecommendedAt)).get()?.value ?? 0;
  const outboundOpens = database.select({ value: count() }).from(analyticsEvents).where(and(eq(analyticsEvents.type, "outbound_book_open"), between(analyticsEvents.occurredAt))).get()?.value ?? 0;
  const wantToRead = database.select({ value: count() }).from(userBooks).where(eq(userBooks.status, "want_to_read")).get()?.value ?? 0;
  const read = database.select({ value: count() }).from(userBooks).where(eq(userBooks.status, "read")).get()?.value ?? 0;
  const statusChanges = database.select({ value: count() }).from(analyticsEvents).where(and(or(eq(analyticsEvents.type, "book_status_changed"), eq(analyticsEvents.type, "book_removed")), between(analyticsEvents.occurredAt))).get()?.value ?? 0;

  const topBooks = database.select({ sourceId: recommendationRunBooks.sourceId, value: count() }).from(recommendationRunBooks).innerJoin(recommendationRuns, eq(recommendationRunBooks.runId, recommendationRuns.id)).where(between(recommendationRuns.createdAt)).groupBy(recommendationRunBooks.sourceId).orderBy(desc(count())).limit(10).all();
  const directions = database.select({ direction: analyticsEvents.direction, value: count() }).from(analyticsEvents).where(and(eq(analyticsEvents.type, "analysis_finalized"), between(analyticsEvents.occurredAt))).groupBy(analyticsEvents.direction).orderBy(desc(count())).all();
  const pageViews = database.select({ route: analyticsEvents.route, value: count() }).from(analyticsEvents).where(and(eq(analyticsEvents.type, "page_view"), between(analyticsEvents.occurredAt))).groupBy(analyticsEvents.route).orderBy(desc(count())).all();
  const unknownLegacyRuns = database.select({ value: count() }).from(recommendationRuns).where(and(isNull(recommendationRuns.direction), between(recommendationRuns.createdAt))).get()?.value ?? 0;
  return { totalAccounts, accountsCreated, activeAuthenticatedUsers, authenticatedFinalAnalyses, totalFinalAnalyses, generatedRecommendations, newDistinctRecommendations, outboundOpens, wantToRead, read, statusChanges, topBooks, directions, pageViews, unknownLegacyRuns };
}
