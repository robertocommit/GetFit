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
