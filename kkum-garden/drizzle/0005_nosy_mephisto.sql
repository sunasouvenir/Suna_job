CREATE TABLE `plaza_votes` (
	`room` text NOT NULL,
	`owner` text NOT NULL,
	`material` integer NOT NULL,
	`hue` integer NOT NULL,
	`tone` integer NOT NULL,
	`ornate` integer NOT NULL,
	PRIMARY KEY(`room`, `owner`)
);
