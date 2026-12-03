-- Migration 0003: Migration status tracking
-- Records which schema migrations have been applied so they are not re-run.

CREATE TABLE IF NOT EXISTS migration_status (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  migration_name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);
