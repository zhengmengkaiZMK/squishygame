CREATE TABLE `blog_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`locale` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`category` text,
	`image` text,
	`content` text NOT NULL,
	`date` integer NOT NULL,
	`published` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `blog_posts_slug_locale_idx` ON `blog_posts` (`slug`,`locale`);--> statement-breakpoint
CREATE INDEX `blog_posts_date_idx` ON `blog_posts` (`date`);