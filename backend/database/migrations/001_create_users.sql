CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(254) NOT NULL
    CONSTRAINT users_email_normalized CHECK (email = lower(btrim(email)) AND btrim(email) <> ''),
  password_hash TEXT NOT NULL
    CONSTRAINT users_password_hash_nonempty CHECK (btrim(password_hash) <> ''),
  role TEXT NOT NULL
    CONSTRAINT users_role_allowed CHECK (role IN ('student', 'recruiter', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx ON users (email);
CREATE INDEX IF NOT EXISTS users_role_idx ON users (role);
