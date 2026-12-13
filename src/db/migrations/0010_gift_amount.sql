-- Outstanding standard checkouts created before rare gifts cost $1.99.
ALTER TABLE gift ADD COLUMN price_cents INTEGER NOT NULL DEFAULT 199 CHECK(price_cents > 0);
