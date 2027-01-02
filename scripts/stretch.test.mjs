import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steps, total, stretchDay, clock } from '../src/lib/stretch.ts';

test('one continuous hour including transitions and breathing', () => {
  assert.equal(total, 3600);
  assert.equal(clock(total), '60:00');
  let cursor = 0;
  const minutes = Array(7).fill(0);
  for (const step of steps) {
    assert.equal(step.start, cursor);
    cursor += step.duration;
    minutes[step.block] += step.duration / 60;
    if (step.preparing) assert.equal(step.duration, 15);
    else if (step.hold) assert.equal(step.duration, 30);
  }
  assert.deepEqual(minutes, [7,8,8,10,10,12,5]);
});
test('equal work for both sides', () => {
  for (const name of new Set(steps.filter(s => s.side).map(s => s.name))) {
    const work = steps.filter(s => !s.preparing && s.name === name);
    assert.deepEqual(work.map(s => s.side), Array(work.length / 2).fill(['Destro','Sinistro']).flat());
  }
});
test('January only, including Saturday 2nd', () => {
  for (const day of ['02','05','07','30']) assert.ok(stretchDay('2027-01-' + day));
  for (const date of ['2026-12-31','2027-01-03','2027-01-04','2027-01-06','2027-01-32','2027-02-02']) assert.ok(!stretchDay(date));
});

import { exercises, sequence, preparationTime, afterExercise } from '../src/lib/stretch.ts';
test('preview covers each interval exactly once, including alternating sides', () => {
  assert.deepEqual(exercises.flatMap(e => e.parts), steps);
  assert.equal(preparationTime, 58*15);
  assert.equal(exercises.reduce((sum,e) => sum + e.seconds,0), total);
  assert.equal(exercises[0].dose,'5 min');
  assert.equal(sequence[3].items[1].dose,'2 × 30 s per lato');
  assert.equal(sequence[3].items[1].seconds,180);
  for (const [i,e] of exercises.entries()) {
    for (const s of e.parts) assert.equal(steps[afterExercise(steps.indexOf(s))],exercises[i+1]?.parts[0]);
  }
});
