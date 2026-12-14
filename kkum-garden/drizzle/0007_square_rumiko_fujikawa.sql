CREATE TABLE `drafts` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`answers` text NOT NULL,
	`stamp` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
