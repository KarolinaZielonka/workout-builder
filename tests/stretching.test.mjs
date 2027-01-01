import assert from 'node:assert/strict';
import test from 'node:test';

import { STRETCH_IDS, STRETCHES } from '../src/data/stretches.ts';
import art from '../src/data/stretch-art.json' with { type: 'json' };
import {
  HOLD_SECONDS,
  MAX_STEPS,
  READY_SECONDS,
  buildRoutine,
  seededRandom,
  startStretching,
  stretchReducer,
} from '../src/lib/stretching.ts';

const GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'glutes', 'legs'];

test('every stretch has both drawings and every area has a stretch', () => {
  assert.deepEqual(STRETCHES.map((stretch) => stretch.id).sort(), [...STRETCH_IDS].sort());
  assert.deepEqual(Object.keys(art).sort(), [...STRETCH_IDS].sort());
  for (const id of STRETCH_IDS) assert.ok(art[id].female && art[id].male);
  for (const group of GROUPS)
    assert.ok(STRETCHES.some((stretch) => stretch.groups.includes(group)), group);
});

test('a routine covers the trained areas, stays short and never repeats a stretch', () => {
  for (let seed = 1; seed <= 50; seed++) {
    for (const groups of [['chest'], ['legs', 'glutes'], ['back', 'arms', 'core'], GROUPS]) {
      const steps = buildRoutine(STRETCHES, groups, seededRandom(seed));
      assert.ok(steps.length > 0 && steps.length <= MAX_STEPS);
      assert.ok(steps.every((step) => step.stretch.groups.some((group) => groups.includes(group))));
      const ids = steps.filter((step) => step.side !== 2).map((step) => step.stretch.id);
      assert.equal(new Set(ids).size, ids.length);
      for (const group of groups)
        assert.ok(steps.some((step) => step.stretch.groups.includes(group)), group);
    }
  }
});

test('two-sided stretches run as consecutive first and second sides', () => {
  const steps = buildRoutine(STRETCHES, ['arms'], seededRandom(3));
  steps.forEach((step, index) => {
    if (step.side === 1) assert.deepEqual(steps[index + 1], { stretch: step.stretch, side: 2 });
  });
});

test('the same seed gives the same routine', () => {
  const routine = () => buildRoutine(STRETCHES, ['legs', 'back'], seededRandom(1798826000000));
  assert.deepEqual(routine(), routine());
});

test('the timer moves from ready to hold to the next stretch', () => {
  let state = startStretching(0);
  assert.deepEqual(state, { index: 0, phase: 'ready', endsAt: READY_SECONDS * 1000 });
  assert.equal(stretchReducer(state, { type: 'tick', now: 100 }), state);
  state = stretchReducer(state, { type: 'tick', now: 5000 });
  assert.deepEqual(state, { index: 0, phase: 'hold', endsAt: 5000 + HOLD_SECONDS * 1000 });
  state = stretchReducer(state, { type: 'tick', now: 35000 });
  assert.deepEqual(state, { index: 1, phase: 'ready', endsAt: 35000 + READY_SECONDS * 1000 });
});

test('pausing freezes the time left and skipping moves on', () => {
  let state = stretchReducer(startStretching(0), { type: 'pause', now: 2000 });
  assert.equal(state.pausedLeftMs, 3000);
  assert.equal(stretchReducer(state, { type: 'tick', now: 60000 }), state);
  state = stretchReducer(state, { type: 'resume', now: 60000 });
  assert.deepEqual(state, { index: 0, phase: 'ready', endsAt: 63000 });
  state = stretchReducer(state, { type: 'skip', now: 61000 });
  assert.deepEqual(state, { index: 1, phase: 'ready', endsAt: 61000 + READY_SECONDS * 1000 });
});
