import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { exerciseGuides, schedule, workouts } from '../src/lib/program.ts';
import { newTrainingContext, seedLogs } from '../src/lib/november.ts';
import { orsoExercises, orsoStats, orsoVersion } from '../src/lib/orso.ts';
import { orsoGuides } from '../src/lib/orso-guides.ts';
import { footGuides } from '../src/lib/foot-block.ts';
import { cervicalGuides } from '../src/lib/cervical-guides.ts';
import { validateSession } from '../src/lib/session-validation.ts';
import { orsoSuggestion } from '../src/lib/progression.ts';

test('Orso covers every scheduled date in Q1 only', () => {
  const phase = schedule('2026-08-25').filter(d => d.date >= '2027-01-01');
  assert.equal(phase.length, 38);
  assert.equal(phase.at(-1).date, '2027-03-30');
  assert.equal(newTrainingContext('2026-12-31','B'), null);
  assert.equal(newTrainingContext('2027-01-02','A'), null);
  assert.equal(newTrainingContext('2027-04-01','B'), null);
  for (const { date, type } of phase) {
    const plan = newTrainingContext(date,type);
    assert.equal(plan.version, orsoVersion);
    assert.equal(plan.exercises[0].id, { A:'deadlift', B:'rdl', C:'leg-press' }[type]);
    assert.deepEqual(plan.exercises.slice(-3).map(e => e.id), ['feet-short','feet-wall','feet-balance']);
    assert.equal(new Set(plan.exercises.map(e => e.id)).size, plan.exercises.length);
  }
});

test('each movement has instructions and an illustration for its workout', () => {
  const guides = {...exerciseGuides, ...footGuides, ...cervicalGuides, ...orsoGuides};
  for (const type of ['A','B','C']) for (const e of orsoExercises(type)) {
    const guide = guides[e.id];
    assert.ok(guide?.steps.length && guide.setup && guide.breathing, e.id);
    if (guide.image) assert.ok(existsSync('static' + guide.image), e.id);
    else assert.ok(workouts[type].exercises.some(item => item.id === e.id) || e.id === 'leg-press', e.id);
  }
});

test('removed sets can be saved but missing movements and incomplete neck logs cannot', () => {
  const date = '2027-01-07', type = 'B';
  const trainingContext = newTrainingContext(date,type);
  const logs = Object.fromEntries(trainingContext.exercises.map(e => [e.id, seedLogs(e).map(l => ({...l,completed:true}))]));
  const session = {date,type,trainingContext,logs,completed:true};
  logs.rdl.pop();
  assert.equal(validateSession(session),null);
  logs['chin-nod'][0].holdSeconds = null;
  assert.ok(validateSession(session));
  logs['chin-nod'].forEach(l => {l.completed = false; l.skipped = true});
  assert.equal(validateSession(session),null);
  const stats = orsoStats([{...session,completedAt:'done',durationMinutes:58},session]);
  assert.deepEqual([stats.total,stats.withinHour,stats.neck,stats.core,stats.feet],[1,1,0,1,1]);
  delete logs.rdl;
  assert.ok(validateSession(session));
});

test('avoid copying a single into a volume day and progress only after manageable work', () => {
  const bench = orsoExercises('C').find(e => e.id === 'bench');
  const log = {weight:80,reps:1,effort:4,completed:true,skipped:false};
  assert.equal(orsoSuggestion(bench,[log],false).weight,null);
  const sets = Array(3).fill({...log,weight:55,reps:12,effort:2});
  assert.equal(orsoSuggestion(bench,sets,false).weight,57.5);
  assert.equal(orsoSuggestion(bench,sets.slice(1),false).weight,55);
  assert.equal(orsoSuggestion(bench,sets,true).weight,55);
});
