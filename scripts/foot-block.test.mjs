import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { footBlockVersion, footBlockWeek, footGuides } from '../src/lib/foot-block.ts';
import { newTrainingContext, seedLogs, sessionExercises } from '../src/lib/november.ts';
import { schedule } from '../src/lib/program.ts';
import { validateSession } from '../src/lib/session-validation.ts';

test('six scheduled workouts use the illustrated foot block only within its dates', () => {
  const block = schedule('2026-08-25').filter(({ date, type }) => newTrainingContext(date, type)?.version === footBlockVersion);
  assert.deepEqual(block.map(({ date }) => date), ['01', '03', '05', '08', '10', '12'].map(day => `2026-12-${day}`));
  assert.deepEqual(block.map(({ date }) => footBlockWeek(date)), [1, 1, 1, 2, 2, 2]);
  assert.equal(newTrainingContext('2026-12-01', 'B'), null);
  assert.equal(newTrainingContext('2026-12-02', 'A'), null);

  for (const { date, type } of block) {
    for (const exercise of newTrainingContext(date, type).exercises) {
      assert.ok(exercise.id.startsWith('feet-'));
      assert.ok(seedLogs(exercise).every(log => log.weight === exercise.startWeight && !log.completed));
      const { image } = footGuides[exercise.id];
      assert.equal(readFileSync(new URL('../static' + image, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('foot block snapshots preserve the exercise list and accept completed and excluded sets', () => {
  const date = '2026-12-05';
  const type = 'C';
  const trainingContext = newTrainingContext(date, type);
  const logs = Object.fromEntries(trainingContext.exercises.map(exercise => [exercise.id, seedLogs(exercise)]));
  const session = { date, type, logs, trainingContext };
  assert.deepEqual(sessionExercises(session), trainingContext.exercises);
  assert.equal(validateSession(session), null);
  assert.ok(validateSession({ ...session, completed: true }));
  for (const sets of Object.values(logs)) for (const set of sets) set.skipped = true;
  logs['feet-straight'].forEach(set => {
    set.skipped = false;
    set.completed = true;
  });
  assert.equal(validateSession({ ...session, completed: true }), null);
  assert.ok(validateSession({ ...session, trainingContext: { ...trainingContext, version: 'november-2026' } }));
});

test('December 3 prioritizes calf raises and replaces static balance with a step-down', () => {
  const { exercises } = newTrainingContext('2026-12-03', 'B');
  assert.deepEqual(exercises.map(exercise => exercise.id), [
    'feet-short', 'feet-step-down', 'feet-seated', 'feet-split',
    'feet-extension', 'feet-curl', 'feet-row'
  ]);
  assert.equal(exercises[1].reps, '6 per lato');
  assert.equal(seedLogs(exercises[1]).length, 2);
  assert.equal(exercises[2].sets, 4);
  assert.equal(exercises[2].reps, '10–15');
  assert.match(exercises[5].note, /11–12 ripetizioni/);
  assert.equal(exercises[5].startWeight, null);
});

test('December 10 uses four series and heavier targets on the three requested machines', () => {
  const { exercises } = newTrainingContext('2026-12-10', 'B');
  assert.deepEqual(exercises.map(exercise => exercise.id), [
    'feet-short', 'feet-balance', 'feet-press', 'feet-split',
    'feet-extension', 'feet-curl', 'feet-seated'
  ]);
  assert.deepEqual(exercises.slice(2).map(exercise => exercise.sets), [4, 3, 4, 4, 4]);
  assert.deepEqual(exercises.map(exercise => exercise.startWeight), [null, null, 105, null, 32.5, 32.5, null]);
});

test('regular training after the foot block replaces back squats and preserves historical logs', () => {
  for (const date of ['2026-12-15', '2026-12-22', '2027-01-05']) {
    const exercises = sessionExercises({date, type: 'A', logs: {}});
    assert.equal(exercises[0].id, 'deadlift');
    assert.ok(!exercises.some(e => e.id === 'squat'));
    assert.deepEqual(exercises.slice(0, 6).map(e => e.startWeight), [60, 60, 60, 9, 12, 20]);
  }
  for (const date of ['2026-12-19', '2026-12-26', '2027-01-23']) {
    const exercises = sessionExercises({date, type: 'C', logs: {}});
    assert.ok(!exercises.some(e => e.id === 'leg-press'));
    for (const [id, weight] of Object.entries({deadlift: 60, bench: 60, row: 60, lateral: 9, curl: 12, carry: 20})) {
      const exercise = exercises.find(item => item.id === id);
      assert.equal(exercise.startWeight, weight);
      assert.deepEqual(exercise.prescription, { fromDate: '2026-12-15', weight });
    }
  }
  const session = { date: '2026-11-24', type: 'A', logs: { squat: [{}, {}, {}, {}] } };
  assert.equal(sessionExercises(session)[0].id, 'squat');
});
