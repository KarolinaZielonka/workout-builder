import assert from 'node:assert/strict';
import test from 'node:test';

import { createHistoryStore } from '../src/lib/history-store.ts';

const row = (id) => ({ id: String(id), finishedAt: id, exercises: [] });
const valid = (item) => typeof item?.id === 'string' && Array.isArray(item.exercises);

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  const writes = [];
  return {
    values,
    writes,
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      writes.push([key, value]);
      values.set(key, value);
    },
    async removeItem(key) {
      values.delete(key);
    },
    async getAllKeys() {
      return [...values.keys()];
    },
    async multiGet(keys) {
      return keys.map((key) => [key, values.get(key)]);
    },
    async multiSet(entries) {
      for (const [key, value] of entries) await this.setItem(key, value);
    },
  };
}

for (const key of ['history:v1', 'history:v2']) {
  test('migrates ' + key + ' once, and deleted workouts stay deleted', async () => {
    const db = memoryStorage({ [key]: JSON.stringify([row(1), row(2)]) });
    const store = createHistoryStore(db, valid);
    assert.deepEqual(await store.load(), [row(2), row(1)]);
    assert.equal(db.values.has(key), false);
    await store.remove('2');
    assert.deepEqual(await createHistoryStore(db, valid).load(), [row(1)]);
    assert.deepEqual(await store.save(row(2)), [row(2), row(1)]);
  });
}

test('interrupted migration preserves the original and retries without duplicates', async () => {
  const db = memoryStorage({ 'history:v2': JSON.stringify([row(1), row(2)]) });
  const partial = {
    ...db,
    async multiSet([first]) {
      await db.setItem(...first);
      throw new Error('interrupted');
    },
  };
  await assert.rejects(createHistoryStore(partial, valid).load(), /interrupted/);
  assert.ok(db.values.has('history:v2'));
  assert.deepEqual(await createHistoryStore(db, valid).load(), [row(2), row(1)]);
});

test('serializes overlapping changes and recovers after a failed write', async () => {
  const db = memoryStorage();
  const store = createHistoryStore(db, valid);
  await store.load();
  const write = db.setItem;
  db.setItem = async () => {
    throw new Error('full');
  };
  await assert.rejects(store.save(row(1)), /full/);
  db.setItem = write;
  await Promise.all([
    store.save(row(2)),
    store.save(row(3)),
    store.rate('2', 5),
    store.remove('3'),
  ]);
  const expected = [{ ...row(2), effort: 5 }];
  assert.deepEqual(await store.load(), expected);
  assert.deepEqual(await createHistoryStore(db, valid).load(), expected);
});

test('rating a workout writes only that record, independent of history length', async () => {
  const original = Array.from({ length: 1000 }, (_, i) => row(i));
  const db = memoryStorage({ 'history:v2': JSON.stringify(original) });
  const store = createHistoryStore(db, valid);
  await store.load();
  db.writes.length = 0;
  await store.rate('50', 4);
  assert.equal(db.writes.length, 1);
  assert.deepEqual(JSON.parse(db.writes[0][1]), { ...row(50), effort: 4 });
  await store.rate('50', 4);
  assert.equal(db.writes.length, 1);
});
