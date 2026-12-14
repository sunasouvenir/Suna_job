CREATE TABLE `gifts` (
	`room` text NOT NULL,
	`sender` text NOT NULL,
	`target` text NOT NULL,
	`kind` integer NOT NULL,
	PRIMARY KEY(`room`, `sender`, `target`)
);
--> statement-breakpoint
CREATE TABLE `progress` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`id` text NOT NULL,
	`nickname` text NOT NULL,
	`stage` integer NOT NULL,
	`lengths` text NOT NULL,
	`flags` integer NOT NULL,
	`stamp` integer NOT NULL,
	`ping` text NOT NULL,
	`question` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
