// DEVTOOLS: backfill M7 numai pentru run-uri legacy cu directie determinabila unanim din catalog.
import { eq, isNull } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "../src/lib/db/schema";
import { recommendationRunBooks, recommendationRuns } from "../src/lib/db/schema";
import { sourceCatalog } from "../src/data/sources";

export function backfillLegacyDirections(database: BetterSQLite3Database<typeof schema>) {
  const directions = new Map(sourceCatalog.map((source) => [source.id, source.direction]));
  let updated = 0;
  for (const run of database.select({ id: recommendationRuns.id }).from(recommendationRuns).where(isNull(recommendationRuns.direction)).all()) {
    const books = database.select({ sourceId: recommendationRunBooks.sourceId }).from(recommendationRunBooks).where(eq(recommendationRunBooks.runId, run.id)).all();
    const resolved = books.map((book) => directions.get(book.sourceId));
    const unique = new Set(resolved);
    const direction = resolved[0];
    if (books.length > 0 && direction && resolved.every((item) => item === direction) && unique.size === 1) {
      database.update(recommendationRuns).set({ direction }).where(eq(recommendationRuns.id, run.id)).run();
      updated += 1;
    }
  }
  return updated;
}
