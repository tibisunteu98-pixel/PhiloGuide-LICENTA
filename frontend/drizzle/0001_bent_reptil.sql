CREATE TABLE `recommendation_history` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`source_id` text NOT NULL,
	`first_question` text NOT NULL,
	`first_recommended_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recommendation_history_user_source_unique` ON `recommendation_history` (`user_id`,`source_id`);--> statement-breakpoint
CREATE INDEX `recommendation_history_user_date_index` ON `recommendation_history` (`user_id`,`first_recommended_at`);--> statement-breakpoint
ALTER TABLE `recommendation_runs` ADD `request_id` text NOT NULL DEFAULT '';--> statement-breakpoint
UPDATE `recommendation_runs` SET `request_id` = 'legacy-' || `id` WHERE `request_id` = '';--> statement-breakpoint
CREATE UNIQUE INDEX `recommendation_runs_user_request_unique` ON `recommendation_runs` (`user_id`,`request_id`);--> statement-breakpoint
ALTER TABLE `user_books` DROP COLUMN `first_question`;
