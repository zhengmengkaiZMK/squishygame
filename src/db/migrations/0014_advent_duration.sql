-- Existing calendars and the previous Worker version use 24 doors.
-- The new Worker sets the duration explicitly when creating a calendar.
ALTER TABLE advent ADD COLUMN door_count INTEGER NOT NULL DEFAULT 24
  CHECK (door_count IN (12, 24));
