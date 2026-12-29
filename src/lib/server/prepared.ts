// Seven January A/C templates were generated before edit revisions existed.
// Evaluate again under the workout lock on first save, before replacing their logs.
export const preparedJanuary = `(
  workout_date IN ('2027-01-02','2027-01-05','2027-01-09','2027-01-12','2027-01-16','2027-01-19','2027-01-23')
  AND workout_type IN ('A','C') AND training_context IS NULL AND edit_revision = 0
  AND completed_at IS NULL AND skipped_reason IS NULL AND duration_minutes IS NULL
  AND cardio_minutes IS NULL AND notes = ''
  AND NOT EXISTS (SELECT 1 FROM set_logs l WHERE l.session_id = workout_sessions.id
    AND (l.completed OR l.skipped OR l.effort IS NOT NULL))
)`;
