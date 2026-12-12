ALTER TABLE internships
  ADD COLUMN IF NOT EXISTS recruiter_id BIGINT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'internships'::regclass
      AND conname = 'internships_recruiter_id_fkey'
  ) THEN
    ALTER TABLE internships
      ADD CONSTRAINT internships_recruiter_id_fkey
      FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE RESTRICT;
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS internships_recruiter_id_idx ON internships (recruiter_id);

UPDATE internships
SET recruiter_id = (
  SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1
)
WHERE recruiter_id IS NULL
  AND EXISTS (SELECT 1 FROM users WHERE role = 'admin');

CREATE TABLE IF NOT EXISTS applications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  internship_id BIGINT NOT NULL
    CONSTRAINT applications_internship_id_fkey
    REFERENCES internships(id) ON DELETE RESTRICT,
  student_id BIGINT NOT NULL
    CONSTRAINT applications_student_id_fkey
    REFERENCES users(id) ON DELETE RESTRICT,
  cover_letter TEXT NOT NULL
    CONSTRAINT applications_cover_letter_nonempty CHECK (btrim(cover_letter) <> ''),
  resume_url TEXT NOT NULL
    CONSTRAINT applications_resume_url_https CHECK (resume_url ~* '^https://'),
  status TEXT NOT NULL DEFAULT 'submitted'
    CONSTRAINT applications_status_allowed CHECK (
      status IN ('submitted', 'shortlisted', 'accepted', 'rejected')
    ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT applications_student_internship_unique UNIQUE (student_id, internship_id)
);

CREATE INDEX IF NOT EXISTS applications_internship_status_created_idx
  ON applications (internship_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS applications_student_created_idx
  ON applications (student_id, created_at DESC);
