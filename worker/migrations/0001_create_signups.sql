-- Sign-ups from the quiz (decision 0009). Only what's needed to follow up.
-- No IP addresses, no quiz answers beyond the buyer type, no tracking.
CREATE TABLE signups (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL,
  phone      TEXT,
  buyer_type TEXT,
  consent    INTEGER NOT NULL CHECK (consent = 1)
);
CREATE INDEX signups_created_at ON signups (created_at);
