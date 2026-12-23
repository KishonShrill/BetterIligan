-- Community water-supply reports, one row per report (Cloudflare D1 / SQLite).
--
-- Same conventions as 0001_bangon.sql: app-generated TEXT ids, ISO-8601 TEXT
-- timestamps, 0/1 booleans, CHECK sets kept in sync with
-- validations/waterSchema.ts.
--
--   barangay_code  PSGC code from data/iligan/barangay-boundaries.json
--   started_at     when the reporter says it started (optional)
--   note_status    notes stay 'pending' until a moderator approves them
--   hidden         1 when a moderator removed the whole report
--   reporter_key   keyed hash of the network address, never the address itself.
--                  Used for rate limits and to count one connection once.
--                  Set to NULL after 48 hours.

CREATE TABLE IF NOT EXISTS water_reports (
    id            TEXT PRIMARY KEY,
    barangay_code TEXT NOT NULL,
    status        TEXT NOT NULL CHECK (status IN ('no_water', 'low_pressure', 'water_back')),
    started_at    TEXT,
    note          TEXT,
    note_status   TEXT NOT NULL DEFAULT 'none' CHECK (note_status IN ('none', 'pending', 'approved', 'hidden')),
    hidden        INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
    reporter_key  TEXT,
    created_at    TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_water_reports_public   ON water_reports (hidden, created_at);
CREATE INDEX IF NOT EXISTS idx_water_reports_reporter ON water_reports (reporter_key, created_at);
