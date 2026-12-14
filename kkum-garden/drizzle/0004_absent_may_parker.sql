CREATE TABLE `festivals` (
	`room` text PRIMARY KEY NOT NULL,
	`id` text NOT NULL,
	`started` integer NOT NULL,
	`quiz` text NOT NULL,
	`speaker` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `guesses` (
	`room` text NOT NULL,
	`round` text NOT NULL,
	`owner` text NOT NULL,
	`id` text NOT NULL,
	`nickname` text NOT NULL,
	`choice` integer NOT NULL,
	`points` integer NOT NULL,
	PRIMARY KEY(`room`, `round`, `owner`)
);
--> statement-breakpoint
CREATE TABLE `square` (
	`room` text NOT NULL,
	`slot` integer NOT NULL,
	`garden` text NOT NULL,
	`piece` integer NOT NULL,
	PRIMARY KEY(`room`, `slot`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_display` ON `square` (`room`,`garden`);