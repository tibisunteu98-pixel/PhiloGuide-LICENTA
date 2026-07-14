import "server-only";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import * as schema from "@/lib/db/schema";

function databasePath() {
  const configured = process.env.PHILOGUIDE_DATABASE_PATH ?? "./data/philoguide.sqlite";
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

const globalDatabase = globalThis as typeof globalThis & { philoSqlite?: Database.Database };
const resolvedPath = databasePath();
mkdirSync(path.dirname(resolvedPath), { recursive: true });
export const sqlite = globalDatabase.philoSqlite ?? new Database(resolvedPath);
sqlite.pragma("foreign_keys = ON");
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("busy_timeout = 5000");

if (process.env.NODE_ENV !== "production") globalDatabase.philoSqlite = sqlite;

export const db = drizzle(sqlite, { schema });
