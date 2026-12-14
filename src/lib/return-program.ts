import { workouts } from './program.ts';
import type { Exercise, WorkoutType } from './types';

const deadlift: Exercise = {
  id: 'deadlift', name: 'Stacco da terra convenzionale', sets: 4, reps: '5–6',
  minReps: 5, maxReps: 6, startWeight: 60, unit: 'kg', increment: 2.5,
  note: 'Carico obiettivo, bilanciere incluso. Riparti da terra a ogni ripetizione. Recupera 2–3 minuti.'
};

const firstWeek: Record<WorkoutType, Record<string, [number, number, number | null]>> = {
  A: {
    deadlift: [4, 5, 60], bench: [3, 6, 60], row: [3, 8, 60],
    lateral: [3, 10, 9], curl: [3, 8, 12], 'dead-bug': [2, 30, null]
  },
  B: {
    rdl: [3, 8, 35], 'incline-db': [3, 10, 8], pulldown: [3, 10, 35],
    'split-squat': [3, 10, 0], 'face-pull': [3, 12, 10], 'pallof-hold': [2, 20, null]
  },
  C: {
    'leg-press': [3, 10, 100], bench: [3, 10, 35], row: [3, 10, 35],
    pulldown: [3, 10, 35], lateral: [3, 12, 5], pushdown: [3, 10, 10],
    curl: [3, 10, 8], 'side-plank': [2, 20, null]
  }
};

export function routineFor(date: string, type: WorkoutType) {
  const base = workouts[type];
  if (date < '2026-12-15') return base;
  const returning = date <= '2026-12-19';
  if (!returning && type !== 'A') return base;

  const exercises: Exercise[] = [];
  for (const original of base.exercises) {
    const exercise = original.id === 'squat' ? deadlift : original;
    if (!returning) {
      exercises.push(exercise);
      continue;
    }
    const target = firstWeek[type][exercise.id];
    if (!target) continue;
    const [sets, minReps, startWeight] = target;
    exercises.push({
      ...exercise, sets, minReps, startWeight, prescription: undefined,
      reps: type === 'A' && !exercise.tracking ? String(minReps) : exercise.reps
    });
  }
  const focus = type === 'A' ? 'Stacco da terra · petto · schiena · braccia'
    : type === 'C' ? 'Gambe · petto · schiena · braccia' : base.focus;
  return { ...base, focus, exercises };
}
