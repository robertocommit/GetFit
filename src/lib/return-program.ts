import { workouts } from './program.ts';
import type { Exercise, WorkoutType } from './types';

const firstWeek: Record<WorkoutType, Record<string, [number, number, number | null]>> = {
  A: {
    'leg-press': [4, 8, 115], bench: [3, 8, 35], row: [3, 10, 35],
    lateral: [3, 12, 5], curl: [3, 10, 8], 'dead-bug': [2, 30, null]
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
    const exercise = original.id === 'squat'
      ? { ...workouts.C.exercises.find(item => item.id === 'leg-press')!, sets: 4, minReps: 8, maxReps: 10, reps: '8–10', increment: 5 }
      : original;
    if (!returning) {
      exercises.push(exercise);
      continue;
    }
    const target = firstWeek[type][exercise.id];
    if (!target) continue;
    const [sets, minReps, startWeight] = target;
    exercises.push({
      ...exercise, sets, minReps, startWeight, prescription: undefined,
      note: exercise.id === 'leg-press' && type === 'A'
        ? 'Due serie di avvicinamento. Prova 115 kg solo se 110 kg sono fluidi sulla stessa macchina e il collo resta comodo. Altrimenti resta a 110 kg o scendi. Recupera 2 min.'
        : exercise.note
    });
  }
  const focus = type === 'A' ? 'Leg press · petto · schiena · braccia'
    : type === 'C' ? 'Gambe · petto · schiena · braccia' : base.focus;
  return { ...base, focus, exercises };
}
