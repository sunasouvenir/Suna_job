CREATE TABLE `gardens` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`nickname` text NOT NULL,
	`answers` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `member` ON `gardens` (`room`,`owner`);--> statement-breakpoint
CREATE TABLE `reactions` (
	`target` text NOT NULL,
	`actor` text NOT NULL,
	`heart` integer NOT NULL,
	`face` integer NOT NULL,
	PRIMARY KEY(`target`, `actor`)
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`cap` integer NOT NULL
);
