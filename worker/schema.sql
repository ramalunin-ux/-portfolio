CREATE TABLE IF NOT EXISTS signups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  from_place TEXT NOT NULL,
  inspire TEXT NOT NULL,
  os TEXT NOT NULL,
  heard TEXT NOT NULL,
  country TEXT,
  city TEXT,
  ip_hash TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS signups_ip_time ON signups (ip_hash, created_at);
