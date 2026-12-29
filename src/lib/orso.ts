import { workouts, parseLocalDate, workoutTypeForDate, orsoStart, orsoEnd } from './program.ts';
import { routineFor } from './return-program.ts';
import { footBlockExercises } from './foot-block.ts';
import type { Exercise, WorkoutType, Session } from './types';

export const orsoVersion = 'orso-2027-q1';
export const orsoDetails = {
  A: { title: 'Forza e massa', focus: 'Stacco · panca · presa', pair: 'Alzate laterali e curl' },
  B: { title: 'Gambe, piedi e stabilità', focus: 'Stacco rumeno · equilibrio · core', pair: 'Calf raise e sollevamento punte' },
  C: { title: 'Ipertrofia e resistenza', focus: 'Leg press · spalle · braccia', pair: 'Hammer curl e pushdown' }
};

export function orsoDate(date: string, type: WorkoutType) {
  return date >= orsoStart && date < orsoEnd && workoutTypeForDate(parseLocalDate(date)) === type;
}

const catalogue = [
  ...routineFor('2026-12-29', 'A').exercises, ...workouts.B.exercises, ...workouts.C.exercises,
  ...footBlockExercises('2026-12-01', 'A')
];

function lift(id: string, sets: number, min: number, max = min, options: Partial<Exercise> = {}): Exercise {
  const base = catalogue.find(e => e.id === id);
  return {
    id, name: base?.name ?? id, unit: base?.unit ?? 'kg', increment: base?.increment ?? null,
    startWeight: null, sets, reps: min === max ? String(min) : `${min}–${max}`,
    minReps: min, maxReps: max, ...options
  };
}
const body = { resistanceType: 'bodyweight' as const };
const carry = { ...catalogue.find(e => e.id === 'carry')!, sets: 3, startWeight: null, prescription: undefined };
const neckNote = 'Solo se già concordato con il fisioterapista. Usa la durata concordata, senza aumentare la resistenza. Se dà fastidio, escludi l’esercizio.';
const press = (min: number, max: number) => lift('leg-press', 3, min, max, { note: 'Regola il sedile e verifica il carico con una serie leggera.' });
const abs = (sets: number, max = 10) => lift('reverse-crunch', sets, 10, max, { ...body, note: 'Avvicina il bacino alle costole senza slancio.' });
const plans: Record<WorkoutType, Exercise[]> = {
  A: [
    lift('deadlift', 4, 5, 6, { note: 'Bilanciere incluso. Riparti da terra e recupera 2–3 minuti.', technicalName: 'Deadlift convenzionale', muscles: 'Gambe, glutei e tronco' }),
    lift('bench', 3, 6, 8), lift('row', 3, 8, 10), press(10, 12),
    lift('lateral', 2, 12, 15), lift('curl', 2, 10, 12), carry, abs(3),
    { id: 'neck-iso', name: 'Isometrie cervicali leggere', sets: 2, reps: 'durata concordata per direzione', startWeight: null, unit: 'sec', increment: null, tracking: 'timed', note: neckNote }
  ],
  B: [
    lift('rdl', 3, 8), lift('split-squat', 3, 8, 8, { reps: '8 per lato', note: 'Completa entrambe le gambe in ogni serie.' }),
    lift('incline-db', 3, 10), lift('pulldown', 3, 10), lift('face-pull', 2, 15),
    lift('feet-straight', 3, 15, 15, body), lift('feet-tib', 2, 15, 20, body),
    { ...carry, id: 'suitcase', name: 'Suitcase carry', sets: 2, reps: '1 giro per lato', note: 'Un solo manubrio. Spunta il giro dopo aver percorso la stessa distanza per lato.' },
    lift('pallof-press', 2, 10, 10, { name: 'Pallof press', reps: '10 per lato', note: 'Una serie comprende entrambi i lati.' }),
    { id: 'chin-nod', name: 'Chin nod', sets: 2, reps: 'dose concordata', tracking: 'cervical', unit: 'sec', startWeight: null, increment: null, note: neckNote, ...body }
  ],
  C: [
    press(12, 15), lift('bench', 3, 10, 12), lift('row', 3, 10, 12),
    lift('step-up', 2, 10, 10, { name: 'Step-up', reps: '10 per lato', note: 'Parti a corpo libero. Alterna le gambe e completa entrambi i lati.', unit: 'kg/mano' }),
    lift('lateral', 3, 15), lift('hammer', 2, 12, 12, { name: 'Hammer curl', unit: 'kg/mano', increment: 1 }),
    lift('pushdown', 2, 12), carry, abs(2, 12),
    { ...workouts.C.exercises.find(e => e.id === 'side-plank')!, reps: '30 sec per lato', minReps: 30 }
  ]
};

export const warmup = [
  { id: 'feet-short', name: 'Short foot', reps: '6 per lato' },
  { id: 'feet-wall', name: 'Ginocchio al muro', reps: '6 per lato' },
  { id: 'feet-balance', name: 'Equilibrio su un piede', reps: '20 sec per lato' }
].map((e): Exercise => ({ ...e, sets: 1, unit: 'sec', startWeight: null, increment: null, tracking: 'mobility' }));

export function orsoExercises(type: WorkoutType) {
  return [...plans[type], ...warmup].map(e => ({ ...e }));
}

export function orsoStats(sessions: Session[]) {
  const done = sessions.filter(s => s.completedAt && s.trainingContext?.version === orsoVersion)
    .sort((a,b) => a.date.localeCompare(b.date));
  const measured = done.filter(s => s.durationMinutes != null && s.durationMinutes > 0);
  const completed = (s: Session, id: string) => (s.logs[id] ?? []).filter(l => l.completed && !l.skipped);
  const count = (ids: string[]) => done.filter(s => ids.some(id => completed(s,id).length)).length;
  return {
    total: done.length, timed: measured.length, withinHour: measured.filter(s => s.durationMinutes! <= 60).length,
    feet: count([...warmup.map(e => e.id), 'feet-straight', 'feet-tib']), neck: count(['neck-iso','chin-nod']),
    core: count(['reverse-crunch','side-plank','pallof-press']),
    lifts: ['deadlift','bench','leg-press','carry'].map(id => {
      const exercise = catalogue.find(e => e.id === id)!;
      const history = done.flatMap(s => {
        const sets = completed(s,id).filter(l => l.weight != null);
        const last = sets.at(-1);
        return last ? [{ date:s.date, weight:last.weight, reps:last.reps }] : [];
      });
      return { exercise, history };
    })
  };
}
