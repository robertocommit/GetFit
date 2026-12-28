ALTER TABLE workout_sessions ADD COLUMN IF NOT EXISTS edit_revision bigint NOT NULL DEFAULT 0;
