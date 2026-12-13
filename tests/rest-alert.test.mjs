import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';

import { createRestAlertQueue } from '../src/lib/rest-alert-queue.ts';

test('natural expiry leaves the alert for the OS and expired sessions do not replay', async () => {
  let now = 100;
  const calls = [];
  const update = createRestAlertQueue(
    async (deadline) => calls.push(deadline),
    async () => calls.push('cancel'),
    () => now,
  );
  const end = update(200, 'Rest', 'Next');
  await setImmediate();
  now = 200;
  end();
  update(200, 'Rest', 'Next');
  await setImmediate();
  assert.deepEqual(calls, [200]);
});

test('pausing while scheduling cancels the old alert before scheduling the resumed rest', async () => {
  const calls = [];
  const gate = Promise.withResolvers();
  const update = createRestAlertQueue(
    async (deadline) => {
      await gate.promise;
      calls.push(deadline);
    },
    async () => calls.push('cancel'),
    () => 100,
  );
  const pause = update(200, 'Rest', 'Next');
  await setImmediate();
  pause();
  const skip = update(300, 'Rest', 'Next');
  gate.resolve();
  await setImmediate();
  assert.deepEqual(calls, [200, 'cancel', 300]);
  skip();
  await setImmediate();
  assert.deepEqual(calls, [200, 'cancel', 300, 'cancel']);
});
