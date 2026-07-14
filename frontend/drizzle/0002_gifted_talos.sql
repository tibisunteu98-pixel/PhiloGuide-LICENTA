CREATE TABLE `analytics_events` (
	`id` text PRIMARY KEY NOT NULL,
	`event_key` text NOT NULL,
	`type` text NOT NULL,
	`user_id` text,
	`anonymous_id_hash` text,
	`request_id` text,
	`source_id` text,
	`direction` text,
	`route` text,
	`context` text,
	`recommendation_count` integer,
	`book_status` text,
	`occurred_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "analytics_events_type_check" CHECK("analytics_events"."type" in ('analysis_finalized','outbound_book_open','page_view','book_status_changed','book_removed')),
	CONSTRAINT "analytics_events_recommendation_count_check" CHECK("analytics_events"."recommendation_count" is null or ("analytics_events"."recommendation_count" >= 0 and "analytics_events"."recommendation_count" <= 3)),
	CONSTRAINT "analytics_events_book_status_check" CHECK("analytics_events"."book_status" is null or "analytics_events"."book_status" in ('want_to_read','read'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `analytics_events_event_key_unique` ON `analytics_events` (`event_key`);--> statement-breakpoint
CREATE INDEX `analytics_events_type_date_index` ON `analytics_events` (`type`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `analytics_events_date_index` ON `analytics_events` (`occurred_at`);--> statement-breakpoint
CREATE INDEX `analytics_events_source_type_date_index` ON `analytics_events` (`source_id`,`type`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `analytics_events_user_type_date_index` ON `analytics_events` (`user_id`,`type`,`occurred_at`);--> statement-breakpoint
ALTER TABLE `recommendation_runs` ADD `direction` text;