CREATE TABLE feedback (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  message TEXT NOT NULL CHECK(length(trim(message)) BETWEEN 1 AND 2000),
  created_at INTEGER NOT NULL,
  reply TEXT CHECK(length(trim(reply)) BETWEEN 1 AND 2000),
  replied_at INTEGER,
  replied_by TEXT REFERENCES user(id) ON DELETE SET NULL,
  CHECK ((reply IS NULL) = (replied_at IS NULL))
);
CREATE INDEX feedback_owner ON feedback(user_id, created_at DESC, id DESC);
CREATE INDEX feedback_recent ON feedback(created_at DESC, id DESC);
CREATE INDEX feedback_status ON feedback((replied_at IS NULL), created_at DESC, id DESC);
