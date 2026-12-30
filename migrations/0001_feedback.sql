-- GURU SMART v3.19 — tabel saran & masukan pengguna ke pemilik aplikasi
-- (juga dibuat otomatis oleh Worker saat endpoint /api/feedback pertama kali dipakai;
--  migrasi ini memastikan tabel siap sejak awal untuk deployment baru)
CREATE TABLE IF NOT EXISTS feedback (
  id          TEXT PRIMARY KEY,                    -- UUID unik per masukan
  user_id     TEXT NOT NULL,                       -- id akun Supabase pengirim
  anonymous   INTEGER DEFAULT 0,                   -- 1 = pengirim memilih anonim
  user_name   TEXT,                                -- nama pengirim (null bila anonim)
  user_email  TEXT,                                -- email pengirim (null bila anonim)
  user_role   TEXT,                                -- peran akun (admin/guru/siswa)
  category    TEXT NOT NULL,                       -- saran | bug | tampilan | pujian | lainnya
  rating      INTEGER DEFAULT 0,                   -- bintang 0–5
  message     TEXT NOT NULL,                       -- isi saran (5–2000 karakter)
  app_page    TEXT,                                -- panel terkait (mis. absensi)
  meta_json   TEXT,                                -- info teknis ringan (peran, perangkat)
  status      TEXT DEFAULT 'new',                  -- new | done (penanda pemilik)
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_feedback_user   ON feedback(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status, created_at DESC);
