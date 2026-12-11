CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS internships (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL CONSTRAINT internships_title_nonempty CHECK (btrim(title) <> ''),
  company TEXT NOT NULL CONSTRAINT internships_company_nonempty CHECK (btrim(company) <> ''),
  location TEXT NOT NULL CONSTRAINT internships_location_nonempty CHECK (btrim(location) <> ''),
  mode TEXT NOT NULL CONSTRAINT internships_mode_allowed CHECK (mode IN ('On-site', 'Remote', 'Hybrid')),
  category TEXT NOT NULL CONSTRAINT internships_category_nonempty CHECK (btrim(category) <> ''),
  duration TEXT,
  stipend TEXT,
  description TEXT,
  apply_url TEXT CONSTRAINT internships_apply_url_http CHECK (apply_url IS NULL OR apply_url ~* '^https?://'),
  deadline DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE internships
  ALTER COLUMN id SET GENERATED ALWAYS;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_title_nonempty'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_title_nonempty CHECK (btrim(title) <> '');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_company_nonempty'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_company_nonempty CHECK (btrim(company) <> '');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_location_nonempty'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_location_nonempty CHECK (btrim(location) <> '');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_mode_allowed'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_mode_allowed CHECK (mode IN ('On-site', 'Remote', 'Hybrid'));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_category_nonempty'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_category_nonempty CHECK (btrim(category) <> '');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass AND conname = 'internships_apply_url_http'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_apply_url_http
      CHECK (apply_url IS NULL OR apply_url ~* '^https?://');
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS internships_category_idx ON internships (category);
CREATE INDEX IF NOT EXISTS internships_mode_idx ON internships (mode);
CREATE INDEX IF NOT EXISTS internships_location_idx ON internships (location);
CREATE INDEX IF NOT EXISTS internships_created_at_idx ON internships (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS internships_title_search_idx
  ON internships USING GIN (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS internships_company_search_idx
  ON internships USING GIN (company gin_trgm_ops);
