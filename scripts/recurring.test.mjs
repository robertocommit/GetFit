import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sessionExercises } from '../src/lib/november.ts';
import { exerciseGuides } from '../src/lib/program.ts';
import { exerciseSuggestion } from '../src/lib/progression.ts';

for (const [type, date] of [['A', '2026-12-29'], ['C', '2027-01-02']]) {
  test(`${type} starts with deadlift and adds abs to pre-filled sessions without resetting carry`, () => {
    const session = { type, date, logs: { carry: [{}, {}, {}], deadlift: [{}, {}, {}], bench: [{}] } };
    const plan = sessionExercises(session);
    assert.equal(plan[0].id, 'deadlift');
    assert.equal(plan.find(e => e.id === 'carry').sets, 3);
    const abs = plan.find(e => e.id === 'reverse-crunch');
    assert.equal(abs.sets, 2);
    assert.equal(abs.resistanceType, 'bodyweight');
    assert.equal(exerciseSuggestion(abs, []).weight, null);
    for (const e of [plan[0], abs]) {
      const guide = exerciseGuides[e.id];
      assert.ok(guide.steps.length >= 3 && guide.safety && guide.setup);
      assert.match(readFileSync('static' + guide.image, 'utf8'), /<svg/);
    }
    for (const status of [{completedAt: 'done'}, {skippedReason: 'vacanza'}]) {
      assert.ok(!sessionExercises({...session, ...status}).some(e => e.id === abs.id));
    }
    session.logs[abs.id] = [{}];
    assert.deepEqual(sessionExercises(session).filter(e => e.id === abs.id).map(e => e.sets), [1]);
  });
}

test('Romanian deadlift stays first on B and older A workouts keep their program', () => {
  assert.equal(sessionExercises({ date: '2026-12-31', type: 'B', logs: {} })[0].id, 'rdl');
  assert.ok(!sessionExercises({ date: '2026-12-22', type: 'A', logs: {} }).some(e => e.id === 'reverse-crunch'));
});
