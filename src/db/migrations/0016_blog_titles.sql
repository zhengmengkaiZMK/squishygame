UPDATE blog_posts
SET title = 'How to Play the Dumpling Squishy Game: Three Ways to Squeeze',
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'en';
--> statement-breakpoint
UPDATE blog_posts
SET title = 'Advent Calendar Message Ideas: Inside Jokes, Notes & Riddles',
    updated_at = unixepoch() * 1000
WHERE slug = 'a-calendar-full-of-notes' AND locale = 'en';
--> statement-breakpoint
UPDATE blog_posts
SET title = 'How to Choose a Slow-Rising Squishy Toy',
    description = 'How to pick a slow-rising squishy that feels right in your hand.',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'en';
