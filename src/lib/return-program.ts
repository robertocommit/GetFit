import { workouts } from './program.ts';
import type { Exercise, WorkoutType } from './types';

const deadlift: Exercise = {
  id: 'deadlift', name: 'Stacco da terra convenzionale', sets: 4, reps: '5–6',
  minReps: 5, maxReps: 6, startWeight: 60, unit: 'kg', increment: 2.5,
  technicalName: 'Deadlift convenzionale', muscles: 'Glutei, posteriori della coscia, quadricipiti e tronco',
  note: 'Carico obiettivo, bilanciere incluso. Riparti da terra a ogni ripetizione. Recupera 2–3 minuti.'
};

const targets: Record<string, [number, number, number]> = {
  deadlift: [60, 5, 6], bench: [60, 6, 8], row: [60, 8, 10],
  lateral: [9, 10, 15], curl: [12, 8, 12], carry: [20, 1, 1]
};

const firstWeek: Record<string, [number, number, number | null]> = {
  rdl: [3, 8, 35], 'incline-db': [3, 10, 8], pulldown: [3, 10, 35],
  'split-squat': [3, 10, 0], 'face-pull': [3, 12, 10], 'pallof-hold': [2, 20, null],
  pushdown: [3, 10, 10],
  'side-plank': [2, 20, null], 'dead-bug': [2, 30, null]
};

export function routineFor(date: string, type: WorkoutType) {
  const base = workouts[type];
  if (date < '2026-12-15') return base;
  const returning = date <= '2026-12-19';
  const exercises: Exercise[] = [];
  for (const original of base.exercises) {
    const exercise = original.id === 'squat' ? deadlift
      : original.id === 'leg-press' ? { ...deadlift, sets: original.sets } : original;
    const target = targets[exercise.id];
    if (target) {
      const [startWeight, minReps, maxReps] = target;
      const sets = returning && !exercise.tracking && exercise.id !== 'deadlift' ? 3 : exercise.sets;
      exercises.push({
        ...exercise, sets, minReps, maxReps, startWeight,
        prescription: { fromDate: '2026-12-15', weight: startWeight },
        reps: exercise.tracking === 'carry' ? exercise.reps : `${minReps}–${maxReps}`
      });
    } else if (!returning) {
      exercises.push(exercise);
    } else if (firstWeek[exercise.id]) {
      const [sets, minReps, startWeight] = firstWeek[exercise.id];
      exercises.push({ ...exercise, sets, minReps, startWeight, prescription: undefined });
    }
  }
  if (date >= '2026-12-29' && type !== 'B') {
    exercises.splice(exercises.findIndex(e => e.id === 'carry') + 1, 0, {
      id: 'reverse-crunch', name: 'Crunch inverso', sets: 2, reps: '8–12', minReps: 8, maxReps: 12,
      technicalName: 'Reverse crunch', muscles: 'Retto addominale e obliqui',
      resistanceType: 'bodyweight', unit: 'kg', startWeight: null, increment: null,
      note: 'A corpo libero. Avvicina il bacino alle costole senza slanciare le gambe. Recupera 60 secondi.'
    });
  }
  const focus = type === 'A' ? 'Stacco da terra · petto · schiena · presa' : base.focus;
  return { ...base, focus, exercises };
}
