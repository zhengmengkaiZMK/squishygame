CREATE TABLE studio_order (
  purchase TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 3),
  state TEXT NOT NULL CHECK(state IN ('pending','paid','expired','refunded','grant')),
  intent TEXT UNIQUE,
  granted_by TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX studio_balance ON studio_order(user_id,state);
CREATE TABLE studio_job (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL,
  finish TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'sending',
  remote TEXT,
  lease INTEGER NOT NULL DEFAULT 0,
  cost INTEGER NOT NULL DEFAULT 0,
  problem TEXT,
  code TEXT UNIQUE,
  plays INTEGER NOT NULL DEFAULT 0,
  source TEXT,
  featured TEXT UNIQUE,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(user_id,nonce)
);
CREATE INDEX studio_owner ON studio_job(user_id,created_at DESC);
CREATE INDEX studio_queue ON studio_job(state,lease);
CREATE INDEX studio_time ON studio_job(created_at DESC);
-- Retain cleanup keys across account deletion or interrupted object-store writes.
CREATE TABLE studio_cleanup(id TEXT PRIMARY KEY NOT NULL);
CREATE TRIGGER studio_deleted AFTER DELETE ON studio_job BEGIN
  INSERT OR IGNORE INTO studio_cleanup VALUES(OLD.id);
END;
CREATE TRIGGER studio_removed AFTER UPDATE OF state ON studio_job
WHEN NEW.state IN ('failed','removed','blocked') BEGIN
  INSERT OR IGNORE INTO studio_cleanup VALUES(NEW.id);
END;
