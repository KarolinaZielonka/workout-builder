import assert from 'node:assert/strict';
import test from 'node:test';

import { sessionReducer as reduce } from '../src/lib/session-reducer.ts';

const target = { exerciseId: 'press', setIndex: 0 };
const complete = { type: 'complete', ...target, reps: 9, kg: 6, restEndsAt: 90000 };
function start() {
  return reduce(undefined, {
    type: 'start',
    snapshot: {
      startedAt: 0,
      exerciseIds: ['press', 'row'],
      sets: 1,
      repsBySet: { press: [null], row: [null] },
    },
  });
}

test('editing changes only the completed set, removal clears its rest and weight', () => {
  const before = start();
  const done = reduce(before, complete);
  const edit = reduce(done, { type: 'edit', ...target, reps: 8, kg: 5 });
  assert.deepEqual(edit.repsBySet.press, [8]);
  assert.deepEqual(edit.kgBySet.press, [5]);
  assert.deepEqual(done.kgBySet.press, [6]);
  assert.equal(edit.rest.endsAt, 90000);
  const undone = reduce(edit, { type: 'remove', ...target });
  assert.equal(undone.rest, undefined);
  assert.deepEqual(undone.kgBySet.press, [null]);
  assert.deepEqual(undone.repsBySet, before.repsBySet);
});

test('duplicate taps do not remove a result, and the final set skips rest', () => {
  const first = reduce(start(), complete);
  assert.equal(reduce(first, complete), first);
  const last = reduce(first, { ...complete, exerciseId: 'row' });
  assert.equal(last.rest, undefined);
  assert.equal(reduce(last, { type: 'stop' }), undefined);
});

test('rest survives switching exercises and freezes during pause', () => {
  const open = reduce(reduce(start(), complete), { type: 'open', exerciseId: 'row' });
  const paused = reduce(open, { type: 'pause', now: 20000 });
  assert.equal(reduce(paused, { type: 'endRest' }), paused);
  const resumed = reduce(paused, { type: 'resume', now: 50000 });
  assert.equal(resumed.pausedMs, 30000);
  assert.equal(resumed.rest.endsAt, 120000);
  const ended = reduce(resumed, { type: 'endRest' });
  assert.equal(ended.rest, undefined);
  assert.equal(ended.openId, 'row');
});

test('timed sets support preparation, cancellation, pause and completion', () => {
  const ready = reduce(start(), { type: 'prepare', ...target, seconds: 30, now: 0 });
  assert.equal(ready.hold.endsAt, 5000);
  assert.equal(reduce(ready, { type: 'cancelHold' }).hold, undefined);
  const holding = reduce(ready, { type: 'beginHold', now: 5000 });
  const paused = reduce(holding, { type: 'pause', now: 7000 });
  const resumed = reduce(paused, { type: 'resume', now: 10000 });
  assert.equal(resumed.hold.endsAt, 38000);
  const done = reduce(resumed, { ...complete, reps: 30 });
  assert.equal(done.hold, undefined);
  assert.deepEqual(done.repsBySet.press, [30]);
});

test('finishing an older workout cannot clear its replacement', () => {
  const active = start();
  assert.equal(reduce(active, { type: 'stop', startedAt: 42 }), active);
});
