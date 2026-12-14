-- Website Sekolah: satu ruang data per akun admin sekolah (tenant isolation di Worker).
CREATE TABLE IF NOT EXISTS school_sites (
  owner_user_id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  site_json TEXT NOT NULL,
  site_html TEXT,
  is_published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_school_sites_slug ON school_sites(slug);
