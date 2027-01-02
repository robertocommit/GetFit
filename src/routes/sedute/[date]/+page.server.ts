import { loadAppData } from '$lib/server/loadApp';
import { query } from '$lib/server/db';
import { stretchDay, tests } from '$lib/stretch';
import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(params.date)) error(404, 'Seduta non valida');
  const data = await loadAppData();
  const stretch = stretchDay(params.date) && !data.sessions.some(s => s.workout_date === params.date);
  return { ...data, workoutDate: params.date, stretch };
};

export const actions: Actions = {
  default: async ({ request, params }) => {
    const form = await request.formData();
    const seconds = Number(form.get('seconds'));
    const skipped = Number(form.get('skipped'));
    const ratings = form.getAll('rating').map(Number);
    const measures = form.getAll('measure').map(value => value === '' ? null : Number(value));
    if (measures.length !== tests.length || measures.some(n => n !== null && (!Number.isFinite(n) || n < 0 || n > 300)) ||
        !stretchDay(params.date) || params.date > new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }) ||
        !Number.isInteger(seconds) || seconds < 1 || seconds > 86400 ||
        !Number.isInteger(skipped) || skipped < 0 || skipped > 10000 ||
        ratings.length !== 7 || ratings.some(n => !Number.isInteger(n) || n < 0 || n > 10)) {
      return fail(400, { invalid: true });
    }
    await query(`INSERT INTO stretch_sessions(workout_date, seconds, skipped_steps, ratings, measurements)
      VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`, [params.date, seconds, skipped, JSON.stringify(ratings), JSON.stringify(measures)]);
    redirect(303, '/');
  }
};
