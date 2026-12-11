CREATE TABLE IF NOT EXISTS arcadia_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  content TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
INSERT OR IGNORE INTO arcadia_content (id) VALUES (1);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS arcadia_admin_session (
  token_hash TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS arcadia_admin_session_expiration ON arcadia_admin_session (expires_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS arcadia_login_attempt (
  account TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  until INTEGER NOT NULL
);
