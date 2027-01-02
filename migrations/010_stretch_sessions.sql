CREATE TABLE IF NOT EXISTS stretch_sessions (
  workout_date date PRIMARY KEY,
  completed_at timestamptz NOT NULL DEFAULT now(),
  seconds integer NOT NULL CHECK (seconds BETWEEN 1 AND 86400),
  ratings jsonb NOT NULL,
  measurements jsonb NOT NULL DEFAULT '[]',
  skipped_steps integer NOT NULL DEFAULT 0
);
