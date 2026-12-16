ALTER TABLE studio_order ADD COLUMN referred_job TEXT REFERENCES studio_job(id) ON DELETE SET NULL;
CREATE INDEX studio_referrals ON studio_order(referred_job) WHERE referred_job IS NOT NULL;
