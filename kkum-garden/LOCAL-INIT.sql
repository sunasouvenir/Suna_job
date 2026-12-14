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
CREATE TABLE `plaza_votes` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`material` integer NOT NULL,
	`hue` integer NOT NULL,
	`tone` integer NOT NULL,
	`ornate` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);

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

CREATE TABLE `drafts` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`answers` text NOT NULL,
	`stamp` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
