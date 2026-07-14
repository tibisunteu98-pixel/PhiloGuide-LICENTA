import { sql } from "drizzle-orm";
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  emailNormalized: text("email_normalized").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  disabledAt: integer("disabled_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  uniqueIndex("users_email_normalized_unique").on(table.emailNormalized),
  check("users_role_check", sql`${table.role} in ('user', 'admin')`),
]);

export const profiles = sqliteTable("profiles", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  tokenHash: text("token_hash").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  revokedAt: integer("revoked_at", { mode: "timestamp_ms" }),
}, (table) => [
  uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
  index("sessions_user_id_index").on(table.userId),
  index("sessions_expires_at_index").on(table.expiresAt),
]);

// Schema pregatita pentru M6; M5 nu expune UI sau logica pentru carti/istoric.
export const userBooks = sqliteTable("user_books", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sourceId: text("source_id").notNull(),
  status: text("status", { enum: ["want_to_read", "read"] }).notNull(),
  firstRecommendedAt: integer("first_recommended_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  uniqueIndex("user_books_user_source_unique").on(table.userId, table.sourceId),
  check("user_books_status_check", sql`${table.status} in ('want_to_read', 'read')`),
]);

export const recommendationRuns = sqliteTable("recommendation_runs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  requestId: text("request_id").notNull(),
  firstQuestion: text("first_question").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [uniqueIndex("recommendation_runs_user_request_unique").on(table.userId, table.requestId)]);

export const recommendationRunBooks = sqliteTable("recommendation_run_books", {
  runId: text("run_id").notNull().references(() => recommendationRuns.id, { onDelete: "cascade" }),
  sourceId: text("source_id").notNull(),
  position: integer("position").notNull(),
}, (table) => [primaryKey({ columns: [table.runId, table.sourceId] })]);

export const recommendationHistory = sqliteTable("recommendation_history", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sourceId: text("source_id").notNull(),
  firstQuestion: text("first_question").notNull(),
  firstRecommendedAt: integer("first_recommended_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  uniqueIndex("recommendation_history_user_source_unique").on(table.userId, table.sourceId),
  index("recommendation_history_user_date_index").on(table.userId, table.firstRecommendedAt),
]);
