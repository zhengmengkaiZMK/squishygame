-- Remove third-party (funnysquishy.com) seller section appended to the
-- from-screen-to-shelf post in all locales; content is truncated at the
-- appended heading.
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## Golden Dumpling in a steamer') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'en'
  AND instr(content, '## Golden Dumpling in a steamer') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## 蒸笼里的黄金饺子') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'zh'
  AND instr(content, '## 蒸笼里的黄金饺子') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## Bolinho dourado na cesta de bambu') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'pt'
  AND instr(content, '## Bolinho dourado na cesta de bambu') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## せいろ入りの黄金まん') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'ja'
  AND instr(content, '## せいろ入りの黄金まん') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## Dumpling dorado en vaporera') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'es'
  AND instr(content, '## Dumpling dorado en vaporera') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = rtrim(substr(content, 1, instr(content, '## Ravioli doré dans son panier vapeur') - 3)),
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf'
  AND locale = 'fr'
  AND instr(content, '## Ravioli doré dans son panier vapeur') > 0;
