import type { TrainingContext } from '$lib/types';
import { validateSession } from '$lib/session-validation';
import { footBlockVersion } from '$lib/foot-block';
import { newTrainingContext } from '$lib/november';
import { preparedJanuary } from '$lib/server/prepared';
import { orsoVersion } from '$lib/orso';
import { pool } from '$lib/server/db';
import { json } from '@sveltejs/kit';

const SKIP_REASONS = ['forza_maggiore', 'pigrizia', 'vacanza'];

export async function PUT({ request }) {
  const body = await request.json();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date ?? '') || !['A', 'B', 'C'].includes(body.type)) {
    return json({ error: 'Seduta non valida' }, { status: 400 });
  }
  const hasSkipField = Object.prototype.hasOwnProperty.call(body, 'skippedReason');
  const requestedSkip = body.skippedReason ?? null;
  if (hasSkipField && requestedSkip !== null && !SKIP_REASONS.includes(requestedSkip)) {
    return json({ error: 'Motivo non valido' }, { status: 400 });
  }
  const revision = body.editRevision ?? 0;
  if (!Number.isSafeInteger(revision) || revision < 0) {
    return json({ error: 'Revisione non valida' }, { status: 400 });
  }
  const completing = Boolean(body.completed);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query<{ prepared: boolean; completed_at: string | null; skipped_reason: string | null; training_context: TrainingContext | null }>(
      `SELECT ${preparedJanuary} AS prepared, completed_at::text, skipped_reason, training_context FROM workout_sessions WHERE workout_date = $1 FOR UPDATE`,
      [body.date]
    );
    if (existing.rows[0]?.completed_at) {
      await client.query('COMMIT');
      return json({ ok: true, completedAt: existing.rows[0].completed_at, locked: true });
    }
    const plannedContext = newTrainingContext(body.date, body.type);
    if (!existing.rows[0] && plannedContext?.version === footBlockVersion && !body.trainingContext) {
      await client.query('ROLLBACK');
      return json({ error: 'Ricarica la seduta per aprire il blocco piedi e caviglie' }, { status: 409 });
    }
    const replacing = existing.rows[0]?.prepared && plannedContext?.version === orsoVersion;
    if (plannedContext?.version === orsoVersion && (!existing.rows[0] || replacing) && body.trainingContext?.version !== orsoVersion) {
      await client.query('ROLLBACK');
      return json({ error: 'Ricarica la seduta per aprire il Progetto Orso.' }, { status: 409 });
    }
    // Keep the initial snapshot immutable across future saves and stale clients.
    if (existing.rows[0]?.training_context && !body.trainingContext) {
      await client.query('ROLLBACK');
      return json({ error: 'Ricarica la seduta prima di salvare il nuovo programma' }, { status: 409 });
    }
    if (body.trainingContext && existing.rows[0] && !existing.rows[0].training_context && !replacing) {
      await client.query('ROLLBACK');
      return json({ error: 'Questa seduta conserva la programmazione già registrata' }, { status: 409 });
    }
    if (body.trainingContext) {
      body.trainingContext.exercises = existing.rows[0]?.training_context?.exercises
        ?? plannedContext?.exercises;
    }
    const validationError = validateSession(body);
    if (validationError) {
      await client.query('ROLLBACK');
      return json({ error: validationError }, { status: 400 });
    }
    const skippedReason = hasSkipField ? requestedSkip : (existing.rows[0]?.skipped_reason ?? null);
    if (completing && hasSkipField && skippedReason !== null) {
      await client.query('ROLLBACK');
      return json({ error: 'Seduta non valida' }, { status: 400 });
    }

    const session = await client.query<{ id: string; completed_at: string | null; skipped_reason: string | null; skipped_at: string | null }>(
      `INSERT INTO workout_sessions (workout_date, workout_type, duration_minutes, cardio_minutes, notes, completed_at, skipped_reason, skipped_at, training_context, updated_at, edit_revision)
       VALUES ($1, $2, $3, $4, $5, CASE WHEN $6 THEN now() ELSE NULL END,
         CASE WHEN $6 THEN NULL ELSE $7 END, CASE WHEN $6 THEN NULL WHEN $7 IS NOT NULL THEN now() ELSE NULL END, $8::jsonb, now(), $9)
       ON CONFLICT (workout_date) DO UPDATE SET workout_type = EXCLUDED.workout_type,
       duration_minutes = EXCLUDED.duration_minutes, cardio_minutes = EXCLUDED.cardio_minutes,
       notes = EXCLUDED.notes, completed_at = CASE WHEN $6 THEN COALESCE(workout_sessions.completed_at, now()) ELSE NULL END,
       skipped_reason = CASE WHEN $6 THEN NULL ELSE $7 END,
       skipped_at = CASE WHEN $6 THEN NULL WHEN $7 IS NOT NULL THEN now() ELSE NULL END,
       training_context = COALESCE(EXCLUDED.training_context, workout_sessions.training_context), updated_at = now(), edit_revision = EXCLUDED.edit_revision
       WHERE workout_sessions.completed_at IS NULL AND workout_sessions.edit_revision <= EXCLUDED.edit_revision
       RETURNING id, completed_at::text, skipped_reason, skipped_at::text`,
      [body.date, body.type, body.durationMinutes, body.cardioMinutes, body.notes ?? '', completing, skippedReason, body.trainingContext ? JSON.stringify(body.trainingContext) : null, revision]
    );
    if (!session.rows[0]) {
      const locked = await client.query<{ completed_at: string | null }>(
        `SELECT completed_at::text FROM workout_sessions WHERE workout_date = $1`,
        [body.date]
      );
      await client.query('COMMIT');
      if (!locked.rows[0]?.completed_at) {
        return json({ error: 'Esiste una versione più recente. Ricarica la seduta.' }, { status: 409 });
      }
      return json({ ok: true, completedAt: locked.rows[0]?.completed_at ?? null, locked: true });
    }
    const sessionId = session.rows[0].id;
    if (replacing) {
      await client.query('DELETE FROM set_logs WHERE session_id = $1 AND NOT completed AND NOT skipped AND effort IS NULL', [sessionId]);
    }
    for (const [exerciseId, sets] of Object.entries(body.logs ?? {}) as [string, Record<string, unknown>[]][]) {
      await client.query('DELETE FROM set_logs WHERE session_id = $1 AND exercise_id = $2 AND NOT (set_number = ANY($3::integer[]))', [sessionId, exerciseId, sets.map(set => set.setNumber)]);
      for (const set of sets) {
        const skipped = Boolean(set.skipped);
        const effort = Number(set.effort);
        const normalizedEffort = !skipped && Number.isInteger(effort) && effort >= 1 && effort <= 4 ? effort : null;
        await client.query(
          `INSERT INTO set_logs (session_id, exercise_id, set_number, reps, weight, effort, completed, skipped, hold_seconds, side)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (session_id, exercise_id, set_number) DO UPDATE SET
           reps = EXCLUDED.reps, weight = EXCLUDED.weight, effort = EXCLUDED.effort,
           completed = EXCLUDED.completed, skipped = EXCLUDED.skipped, hold_seconds = EXCLUDED.hold_seconds, side = EXCLUDED.side`,
          [sessionId, exerciseId, set.setNumber, set.reps, set.weight, normalizedEffort, Boolean(set.completed) && !skipped, skipped, set.holdSeconds ?? null, set.side ?? null]
        );
      }
    }
    await client.query('COMMIT');
    return json({
      ok: true,
      completedAt: session.rows[0].completed_at,
      skippedReason: session.rows[0].skipped_reason,
      skippedAt: session.rows[0].skipped_at
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    return json({ error: 'Impossibile salvare la seduta' }, { status: 500 });
  } finally {
    client.release();
  }
}
