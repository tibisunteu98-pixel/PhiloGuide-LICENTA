// DEVTOOLS: aplica migrarile M5 pe baza locala configurata.
import Database from "better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

const databasePath = path.resolve(process.cwd(), process.env.PHILOGUIDE_DATABASE_PATH ?? "./data/philoguide.sqlite");
mkdirSync(path.dirname(databasePath), { recursive: true });
const sqlite = new Database(databasePath);
sqlite.pragma("foreign_keys = ON");
migrate(drizzle(sqlite), { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
sqlite.close();
console.log(`DEVTOOLS: migrari aplicate pe ${databasePath}`);
