ALTER TABLE advent ADD COLUMN share_code TEXT;
UPDATE advent SET share_code = hex(randomblob(6)) WHERE share_code IS NULL;
CREATE UNIQUE INDEX advent_share_code ON advent(share_code);
