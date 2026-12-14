CREATE TABLE `badges` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`id` text NOT NULL,
	`nickname` text NOT NULL,
	`status` text NOT NULL,
	`attempt` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
--> statement-breakpoint
CREATE TABLE `teachers` (
	`room` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL
);
