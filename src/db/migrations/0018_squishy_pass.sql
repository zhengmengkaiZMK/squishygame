CREATE TABLE pass_order (
  purchase TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  device TEXT NOT NULL,
  user_id TEXT REFERENCES user(id) ON DELETE SET NULL,
  price_cents INTEGER NOT NULL CHECK(price_cents=499),
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','paid','expired','refunded')),
  email_hash TEXT,
  payment_intent TEXT UNIQUE,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX pass_owner ON pass_order(user_id,state);
CREATE INDEX pass_browser ON pass_order(device,state);
CREATE INDEX pass_email ON pass_order(email_hash,state);
CREATE TABLE pass_restore (
  device TEXT PRIMARY KEY,
  purchase TEXT NOT NULL REFERENCES pass_order(purchase) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE TABLE pass_attempt (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX pass_expiry ON pass_attempt(expires);
