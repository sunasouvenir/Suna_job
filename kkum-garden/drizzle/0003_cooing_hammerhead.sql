CREATE TABLE `lessons` (
	`room` text PRIMARY KEY NOT NULL,
	`phase` integer NOT NULL,
	`spot` text NOT NULL,
	`reveal` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `replies` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`q` integer NOT NULL,
	`id` text NOT NULL,
	`nickname` text NOT NULL,
	`reply` text NOT NULL,
	`why` text NOT NULL,
	PRIMARY KEY(`room`, `owner`, `q`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reply_id` ON `replies` (`id`);--> statement-breakpoint
CREATE TABLE `voices` (
	`target` text NOT NULL,
	`actor` text NOT NULL,
	`kind` integer NOT NULL,
	PRIMARY KEY(`target`, `actor`)
);
