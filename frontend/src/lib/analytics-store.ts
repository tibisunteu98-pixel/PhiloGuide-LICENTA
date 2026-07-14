import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/lib/db/schema";
import { analyticsEvents } from "@/lib/db/schema";
import { newId } from "@/lib/auth-core";

export type AnalyticsDirection = NonNullable<typeof analyticsEvents.$inferInsert.direction>;
export type OutboundContext = NonNullable<typeof analyticsEvents.$inferInsert.context>;

export function recordAnalyticsEvent(database: BetterSQLite3Database<typeof schema>, event: Omit<typeof analyticsEvents.$inferInsert, "id" | "occurredAt"> & { occurredAt?: Date }) {
  return database.insert(analyticsEvents).values({ id: newId(), occurredAt: event.occurredAt ?? new Date(), ...event }).onConflictDoNothing({ target: analyticsEvents.eventKey }).returning({ id: analyticsEvents.id }).get();
}
