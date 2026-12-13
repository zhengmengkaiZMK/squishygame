CREATE TABLE draw_order (
 purchase TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
 quantity INTEGER NOT NULL,
 price_cents INTEGER NOT NULL,
 state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','paid','expired')),
 created_at INTEGER NOT NULL DEFAULT (unixepoch()),
 CHECK ((quantity=5 AND price_cents=990) OR (quantity=12 AND price_cents=1990) OR (quantity=30 AND price_cents=3990))
);
CREATE INDEX draw_orders_by_member ON draw_order(user_id,state);

CREATE TABLE draw_play (
 request_id TEXT PRIMARY KEY,
 device TEXT NOT NULL,
 user_id TEXT REFERENCES user(id) ON DELETE CASCADE,
 trial INTEGER NOT NULL CHECK(trial IN (0,1)),
 box INTEGER NOT NULL CHECK(box BETWEEN 0 AND 2),
 prize TEXT,
 created_at INTEGER NOT NULL DEFAULT (unixepoch()),
 CHECK(trial=1 OR user_id IS NOT NULL)
);
CREATE UNIQUE INDEX draw_free_device ON draw_play(device) WHERE trial=1;
CREATE UNIQUE INDEX draw_free_account ON draw_play(user_id) WHERE trial=1;
CREATE INDEX draw_history ON draw_play(user_id,trial,prize);
