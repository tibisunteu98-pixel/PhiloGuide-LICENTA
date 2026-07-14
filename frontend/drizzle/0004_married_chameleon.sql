PRAGMA foreign_keys=OFF;
--> statement-breakpoint
CREATE TABLE `__new_analytics_events` (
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
  CONSTRAINT `analytics_events_type_check` CHECK(`type` in ('analysis_finalized','outbound_book_open','page_view','book_status_changed','book_removed')),
  CONSTRAINT `analytics_events_recommendation_count_check` CHECK(`recommendation_count` is null or (`recommendation_count` >= 0 and `recommendation_count` <= 3)),
  CONSTRAINT `analytics_events_book_status_check` CHECK(`book_status` is null or `book_status` in ('want_to_read','read')),
  CONSTRAINT `analytics_events_direction_check` CHECK(`direction` is null or `direction` in ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics')),
  CONSTRAINT `analytics_events_context_check` CHECK(`context` is null or `context` in ('analysis','explore','profile'))
);
--> statement-breakpoint
INSERT INTO `__new_analytics_events` SELECT * FROM `analytics_events`;
--> statement-breakpoint
DROP TABLE `analytics_events`;
--> statement-breakpoint
ALTER TABLE `__new_analytics_events` RENAME TO `analytics_events`;
--> statement-breakpoint
CREATE UNIQUE INDEX `analytics_events_event_key_unique` ON `analytics_events` (`event_key`);
--> statement-breakpoint
CREATE INDEX `analytics_events_type_date_index` ON `analytics_events` (`type`,`occurred_at`);
--> statement-breakpoint
CREATE INDEX `analytics_events_date_index` ON `analytics_events` (`occurred_at`);
--> statement-breakpoint
CREATE INDEX `analytics_events_source_type_date_index` ON `analytics_events` (`source_id`,`type`,`occurred_at`);
--> statement-breakpoint
CREATE INDEX `analytics_events_user_type_date_index` ON `analytics_events` (`user_id`,`type`,`occurred_at`);
--> statement-breakpoint
CREATE TABLE `__new_recommendation_runs` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `request_id` text NOT NULL,
  `direction` text,
  `first_question` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
  CONSTRAINT `recommendation_runs_direction_check` CHECK(`direction` is null or `direction` in ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics'))
);
--> statement-breakpoint
INSERT INTO `__new_recommendation_runs` (`id`,`user_id`,`request_id`,`direction`,`first_question`,`created_at`)
SELECT `id`,`user_id`,`request_id`,`direction`,`first_question`,`created_at` FROM `recommendation_runs`;
--> statement-breakpoint
CREATE TABLE `__new_recommendation_run_books` (
  `run_id` text NOT NULL,
  `source_id` text NOT NULL,
  `position` integer NOT NULL,
  PRIMARY KEY(`run_id`, `source_id`),
	FOREIGN KEY (`run_id`) REFERENCES `__new_recommendation_runs`(`id`) ON UPDATE no action ON DELETE cascade,
  CONSTRAINT `recommendation_run_books_position_check` CHECK(`position` >= 0 and `position` <= 2)
);
--> statement-breakpoint
INSERT INTO `__new_recommendation_run_books` SELECT * FROM `recommendation_run_books`;
--> statement-breakpoint
DROP TABLE `recommendation_run_books`;
--> statement-breakpoint
DROP TABLE `recommendation_runs`;
--> statement-breakpoint
ALTER TABLE `__new_recommendation_runs` RENAME TO `recommendation_runs`;
--> statement-breakpoint
ALTER TABLE `__new_recommendation_run_books` RENAME TO `recommendation_run_books`;
--> statement-breakpoint
CREATE UNIQUE INDEX `recommendation_runs_user_request_unique` ON `recommendation_runs` (`user_id`,`request_id`);
--> statement-breakpoint
CREATE TRIGGER `recommendation_run_books_position_insert_check`
BEFORE INSERT ON `recommendation_run_books`
WHEN NEW.`position` < 0 OR NEW.`position` > 2
BEGIN SELECT RAISE(ABORT, 'invalid recommendation position'); END;
--> statement-breakpoint
CREATE TRIGGER `recommendation_run_books_position_update_check`
BEFORE UPDATE OF `position` ON `recommendation_run_books`
WHEN NEW.`position` < 0 OR NEW.`position` > 2
BEGIN SELECT RAISE(ABORT, 'invalid recommendation position'); END;
--> statement-breakpoint
CREATE TRIGGER `analytics_events_enum_insert_check`
BEFORE INSERT ON `analytics_events`
WHEN (NEW.`direction` IS NOT NULL AND NEW.`direction` NOT IN ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics'))
  OR (NEW.`context` IS NOT NULL AND NEW.`context` NOT IN ('analysis','explore','profile'))
BEGIN SELECT RAISE(ABORT, 'invalid analytics enum'); END;
--> statement-breakpoint
CREATE TRIGGER `analytics_events_enum_update_check`
BEFORE UPDATE OF `direction`, `context` ON `analytics_events`
WHEN (NEW.`direction` IS NOT NULL AND NEW.`direction` NOT IN ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty','general_ethics'))
  OR (NEW.`context` IS NOT NULL AND NEW.`context` NOT IN ('analysis','explore','profile'))
BEGIN SELECT RAISE(ABORT, 'invalid analytics enum'); END;
--> statement-breakpoint
PRAGMA foreign_keys=ON;
