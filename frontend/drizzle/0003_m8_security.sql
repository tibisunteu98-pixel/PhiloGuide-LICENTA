CREATE TABLE `rate_limit_buckets` (
	`bucket_key` text PRIMARY KEY NOT NULL,
	`window_start_ms` integer NOT NULL,
	`count` integer NOT NULL,
	`updated_at_ms` integer NOT NULL,
	CONSTRAINT "rate_limit_buckets_count_check" CHECK(`count` >= 0)
);
--> statement-breakpoint
CREATE INDEX `rate_limit_buckets_updated_at_index` ON `rate_limit_buckets` (`updated_at_ms`);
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
WHEN (NEW.`direction` IS NOT NULL AND NEW.`direction` NOT IN ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty'))
  OR (NEW.`context` IS NOT NULL AND NEW.`context` NOT IN ('analysis','explore','profile'))
BEGIN SELECT RAISE(ABORT, 'invalid analytics enum'); END;
--> statement-breakpoint
CREATE TRIGGER `analytics_events_enum_update_check`
BEFORE UPDATE OF `direction`, `context` ON `analytics_events`
WHEN (NEW.`direction` IS NOT NULL AND NEW.`direction` NOT IN ('existentialism_absurd','stoicism','free_will_determinism','deontology','consequentialism','virtue_ethics','skepticism_knowledge','justice_social_liberty'))
  OR (NEW.`context` IS NOT NULL AND NEW.`context` NOT IN ('analysis','explore','profile'))
BEGIN SELECT RAISE(ABORT, 'invalid analytics enum'); END;
