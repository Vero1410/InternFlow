ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE internships
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS users_role_active_created_idx
  ON users (role, is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS internships_active_created_idx
  ON internships (is_active, created_at DESC, id DESC);
