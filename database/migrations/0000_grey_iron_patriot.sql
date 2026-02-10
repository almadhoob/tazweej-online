CREATE TABLE `audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_type` text NOT NULL,
	`actor_user_id` text,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`data_json` text DEFAULT '{}' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `consents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`proposal_id` integer NOT NULL,
	`actor_type` text NOT NULL,
	`actor_id` text NOT NULL,
	`decision` text NOT NULL,
	`note` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`proposal_id`) REFERENCES `proposals`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `matchmakers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`display_name` text NOT NULL,
	`gender` text NOT NULL,
	`sect_focus` text,
	`location` text NOT NULL,
	`bio` text,
	`is_verified` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `matchmakers_user_id_unique` ON `matchmakers` (`user_id`);--> statement-breakpoint
CREATE INDEX `matchmakers_sect_focus_idx` ON `matchmakers` (`sect_focus`);--> statement-breakpoint
CREATE TABLE `proposals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`created_by_matchmaker_id` integer NOT NULL,
	`from_seeker_id` integer NOT NULL,
	`to_seeker_id` integer NOT NULL,
	`to_matchmaker_id` integer NOT NULL,
	`marriage_type` text NOT NULL,
	`mutah_duration` text,
	`mutah_conditions` text,
	`mahr` text,
	`status` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`revealed_at` integer,
	FOREIGN KEY (`created_by_matchmaker_id`) REFERENCES `matchmakers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`from_seeker_id`) REFERENCES `seekers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`to_seeker_id`) REFERENCES `seekers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`to_matchmaker_id`) REFERENCES `matchmakers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `proposals_status_idx` ON `proposals` (`status`);--> statement-breakpoint
CREATE INDEX `proposals_to_matchmaker_idx` ON `proposals` (`to_matchmaker_id`);--> statement-breakpoint
CREATE INDEX `proposals_created_at_idx` ON `proposals` (`created_at`);--> statement-breakpoint
CREATE TABLE `seekers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`matchmaker_id` integer,
	`pending_matchmaker_id` integer,
	`public_code` text NOT NULL,
	`gender` text NOT NULL,
	`sect` text NOT NULL,
	`birth_year` integer NOT NULL,
	`location` text NOT NULL,
	`wali_required` integer DEFAULT false NOT NULL,
	`wali_name` text,
	`wali_contact` text,
	`preferences_json` text DEFAULT '{}' NOT NULL,
	`private_notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`matchmaker_id`) REFERENCES `matchmakers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pending_matchmaker_id`) REFERENCES `matchmakers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `seekers_user_id_unique` ON `seekers` (`user_id`);--> statement-breakpoint
CREATE INDEX `seekers_matchmaker_idx` ON `seekers` (`matchmaker_id`);--> statement-breakpoint
CREATE INDEX `seekers_public_code_idx` ON `seekers` (`public_code`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
