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

// Persistenta M6 pentru starile explicite din Cartile mele.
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
  direction: text("direction", { enum: ["existentialism_absurd", "stoicism", "free_will_determinism", "deontology", "consequentialism", "virtue_ethics", "skepticism_knowledge", "justice_social_liberty", "general_ethics"] }),
  firstQuestion: text("first_question").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  uniqueIndex("recommendation_runs_user_request_unique").on(table.userId, table.requestId),
  check("recommendation_runs_direction_check", sql`${table.direction} is null or ${table.direction} in ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics')`),
]);

export const recommendationRunBooks = sqliteTable("recommendation_run_books", {
  runId: text("run_id").notNull().references(() => recommendationRuns.id, { onDelete: "cascade" }),
  sourceId: text("source_id").notNull(),
  position: integer("position").notNull(),
}, (table) => [
  primaryKey({ columns: [table.runId, table.sourceId] }),
  check("recommendation_run_books_position_check", sql`${table.position} >= 0 and ${table.position} <= 2`),
]);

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

export const analyticsEvents = sqliteTable("analytics_events", {
  id: text("id").primaryKey(),
  eventKey: text("event_key").notNull(),
  type: text("type", { enum: ["analysis_finalized", "outbound_book_open", "page_view", "book_status_changed", "book_removed"] }).notNull(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  anonymousIdHash: text("anonymous_id_hash"),
  requestId: text("request_id"),
  sourceId: text("source_id"),
  direction: text("direction", { enum: ["existentialism_absurd", "stoicism", "free_will_determinism", "deontology", "consequentialism", "virtue_ethics", "skepticism_knowledge", "justice_social_liberty", "general_ethics"] }),
  route: text("route"),
  context: text("context", { enum: ["analysis", "explore", "profile"] }),
  recommendationCount: integer("recommendation_count"),
  bookStatus: text("book_status", { enum: ["want_to_read", "read"] }),
  occurredAt: integer("occurred_at", { mode: "timestamp_ms" }).notNull(),
}, (table) => [
  uniqueIndex("analytics_events_event_key_unique").on(table.eventKey),
  index("analytics_events_type_date_index").on(table.type, table.occurredAt),
  index("analytics_events_date_index").on(table.occurredAt),
  index("analytics_events_source_type_date_index").on(table.sourceId, table.type, table.occurredAt),
  index("analytics_events_user_type_date_index").on(table.userId, table.type, table.occurredAt),
  check("analytics_events_type_check", sql`${table.type} in ('analysis_finalized','outbound_book_open','page_view','book_status_changed','book_removed')`),
  check("analytics_events_recommendation_count_check", sql`${table.recommendationCount} is null or (${table.recommendationCount} >= 0 and ${table.recommendationCount} <= 3)`),
  check("analytics_events_book_status_check", sql`${table.bookStatus} is null or ${table.bookStatus} in ('want_to_read','read')`),
  check("analytics_events_direction_check", sql`${table.direction} is null or ${table.direction} in ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics')`),
  check("analytics_events_context_check", sql`${table.context} is null or ${table.context} in ('analysis','explore','profile')`),
]);

// M8: buckets fixed-window. Cheile contin numai identificatori HMAC, niciodata IP brut.
export const rateLimitBuckets = sqliteTable("rate_limit_buckets", {
  bucketKey: text("bucket_key").primaryKey(),
  windowStartMs: integer("window_start_ms").notNull(),
  count: integer("count").notNull(),
  updatedAtMs: integer("updated_at_ms").notNull(),
}, (table) => [
  check("rate_limit_buckets_count_check", sql`${table.count} >= 0`),
  index("rate_limit_buckets_updated_at_index").on(table.updatedAtMs),
]);
