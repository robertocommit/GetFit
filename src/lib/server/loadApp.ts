import type { TrainingContext } from '$lib/types';
import { preparedJanuary } from './prepared';
import { query } from '$lib/server/db';

export async function loadAppData() {
  const settings = await query<{ start_date: string }>("SELECT to_char(start_date, 'YYYY-MM-DD') AS start_date FROM app_settings WHERE id = 1");
  const sessions = await query<{
    edit_revision: string; workout_date: string; workout_type: 'A' | 'B' | 'C'; completed_at: string | null;
    skipped_reason: 'forza_maggiore' | 'pigrizia' | 'vacanza' | null; skipped_at: string | null;
    duration_minutes: number | null; cardio_minutes: number | null; notes: string; training_context: TrainingContext | null;
  }>(`SELECT to_char(workout_date, 'YYYY-MM-DD') AS workout_date, edit_revision, workout_type, completed_at::text,
      skipped_reason, skipped_at::text, duration_minutes, cardio_minutes, notes, training_context
      FROM workout_sessions WHERE NOT ${preparedJanuary} ORDER BY workout_date`);
  const logs = await query<{
    workout_date: string; exercise_id: string; set_number: number; reps: number | null;
    weight: string | null; effort: number | null; completed: boolean; skipped: boolean; hold_seconds: number | null; side: 'left' | 'right' | null;
  }>(`SELECT to_char(s.workout_date, 'YYYY-MM-DD') AS workout_date, l.exercise_id, l.set_number,
      l.reps, l.weight::text, l.effort, l.completed, l.skipped, l.hold_seconds, l.side FROM set_logs l
      JOIN workout_sessions s ON s.id = l.session_id ORDER BY s.workout_date, l.exercise_id, l.set_number`);
  const activities = await query<{
    activity_date: string; activity_type: 'run' | 'wing_chun'; duration_minutes: number | null;
    distance_km: string | null; rpe: number | null; sprint_completed: boolean;
    notes: string; completed_at: string | null;
    skipped_reason: 'forza_maggiore' | 'pigrizia' | 'vacanza' | null; skipped_at: string | null;
  }>(`SELECT to_char(activity_date, 'YYYY-MM-DD') AS activity_date, activity_type,
      duration_minutes, distance_km::text, rpe, sprint_completed, notes, completed_at::text,
      skipped_reason, skipped_at::text
      FROM activity_logs ORDER BY activity_date, activity_type`);

  const stretches = await query<{ date: string; seconds: number; skipped_steps: number; measurements: (number|null)[]; ratings: number[] }>(
    "SELECT to_char(workout_date, 'YYYY-MM-DD') AS date, seconds, skipped_steps, measurements, ratings FROM stretch_sessions ORDER BY workout_date DESC"
  );
  return {
    stretches: stretches.rows,
    startDate: settings.rows[0]?.start_date,
    sessions: sessions.rows,
    logs: logs.rows,
    activities: activities.rows
  };
}
