CREATE TABLE `builders` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`seen` integer NOT NULL,
	`half` integer NOT NULL,
	`ready` integer NOT NULL,
	`caught` integer NOT NULL,
	`model` text NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
--> statement-breakpoint
CREATE TABLE `premieres` (
	`room` text PRIMARY KEY NOT NULL,
	`epoch` integer NOT NULL,
	`invited` integer NOT NULL,
	`start` integer NOT NULL,
	`quiz` text NOT NULL
);
