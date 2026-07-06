-- Journal entries
CREATE TABLE IF NOT EXISTS entries (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_md TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  cover_image_key TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_entries_status_published
  ON entries (status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_entries_slug ON entries (slug);

-- Full-text search (FTS5)
CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
  title,
  excerpt,
  content_md,
  content='entries',
  content_rowid='rowid',
  tokenize='porter unicode61'
);

CREATE TRIGGER IF NOT EXISTS entries_ai AFTER INSERT ON entries BEGIN
  INSERT INTO entries_fts(rowid, title, excerpt, content_md)
  VALUES (NEW.rowid, NEW.title, NEW.excerpt, NEW.content_md);
END;

CREATE TRIGGER IF NOT EXISTS entries_ad AFTER DELETE ON entries BEGIN
  INSERT INTO entries_fts(entries_fts, rowid, title, excerpt, content_md)
  VALUES ('delete', OLD.rowid, OLD.title, OLD.excerpt, OLD.content_md);
END;

CREATE TRIGGER IF NOT EXISTS entries_au AFTER UPDATE ON entries BEGIN
  INSERT INTO entries_fts(entries_fts, rowid, title, excerpt, content_md)
  VALUES ('delete', OLD.rowid, OLD.title, OLD.excerpt, OLD.content_md);
  INSERT INTO entries_fts(rowid, title, excerpt, content_md)
  VALUES (NEW.rowid, NEW.title, NEW.excerpt, NEW.content_md);
END;

-- Media metadata (files stored in R2)
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY NOT NULL,
  entry_id TEXT,
  r2_key TEXT NOT NULL UNIQUE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_media_entry ON media (entry_id);

-- Aggregate page views only (no visitor identifiers)
CREATE TABLE IF NOT EXISTS page_views (
  path TEXT NOT NULL,
  view_date TEXT NOT NULL,
  view_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (path, view_date)
);

-- CSRF tokens (short-lived, minimal retention)
CREATE TABLE IF NOT EXISTS csrf_tokens (
  token_hash TEXT PRIMARY KEY NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_csrf_expires ON csrf_tokens (expires_at);

-- Rate limit buckets (IP hashed, short retention)
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT NOT NULL,
  window_start TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket_key, window_start)
);
