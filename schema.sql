-- KillThePeople.org D1 schema (apply when a D1 slot is available)
-- Account D1 quota was exhausted (10/10) at initial build on 2026-12-13;
-- submissions currently use KV. The Worker writes to this table too if a
-- DB binding is present. Read-side datasets (entities/case files) are served
-- from the embedded seed in src/data.js; these tables mirror that structure
-- for future queryable expansion.

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  name TEXT,
  email TEXT,
  url TEXT,
  page TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);

CREATE TABLE IF NOT EXISTS entities (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  evidence TEXT,
  description TEXT,
  detail TEXT,
  financial_note TEXT,
  verified TEXT,
  sources_json TEXT,
  related_json TEXT
);

CREATE TABLE IF NOT EXISTS case_files (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  industry TEXT,
  lede TEXT,
  sections_json TEXT,
  timeline_json TEXT,
  figures_json TEXT,
  entities_json TEXT,
  sources_json TEXT
);

CREATE TABLE IF NOT EXISTS lobbying_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  name TEXT NOT NULL,
  kind TEXT,          -- industry | client
  amount_usd REAL,
  note TEXT,
  source_url TEXT
);
