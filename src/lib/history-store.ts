import type AsyncStorage from '@react-native-async-storage/async-storage';
import type { SavedWorkout } from '@/lib/history';

type Storage = Pick<
  typeof AsyncStorage,
  'getItem' | 'setItem' | 'removeItem' | 'multiGet' | 'multiSet' | 'getAllKeys'
>;
type Validator = (record: unknown) => record is SavedWorkout;

const MIGRATED = 'history:v3';
const PREFIX = 'history:v3:workout:';
const keyFor = (id: string) => PREFIX + id;

async function load(storage: Storage, valid: Validator) {
  if ((await storage.getItem(MIGRATED)) === null) {
    const raw = (await storage.getItem('history:v2')) ?? (await storage.getItem('history:v1'));
    const legacy: unknown = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(legacy)) throw new Error('Invalid workout history');
    const records = legacy.filter(valid);
    const entries = new Map<string, SavedWorkout>();
    for (const row of records) {
      if (!entries.has(row.id)) entries.set(row.id, row);
    }
    // A failed migration can safely retry before any edits are accepted.
    if (entries.size)
      await storage.multiSet(Array.from(entries, ([id, row]) => [keyFor(id), JSON.stringify(row)]));
    await storage.setItem(MIGRATED, '1');
    if (records.length === legacy.length) {
      await Promise.all(
        ['history:v1', 'history:v2'].map((key) =>
          storage.removeItem(key).catch((error) => console.warn('History cleanup failed', error)),
        ),
      );
    } else console.warn('Skipped invalid workouts, keeping legacy history for recovery');
    return [...entries.values()].sort((a, b) => b.finishedAt - a.finishedAt);
  }

  const keys = (await storage.getAllKeys()).filter((key) => key.startsWith(PREFIX));
  if (!keys.length) return [];
  const workouts: SavedWorkout[] = [];
  for (const [key, json] of await storage.multiGet(keys)) {
    if (json === null) continue;
    try {
      const row: unknown = JSON.parse(json);
      if (valid(row) && keyFor(row.id) === key) workouts.push(row);
      else console.warn('Invalid workout', key);
    } catch (error) {
      console.warn('Unreadable workout', key, error);
    }
  }
  return workouts.sort((a, b) => b.finishedAt - a.finishedAt);
}

export function createHistoryStore(storage: Storage, valid: Validator) {
  let records: SavedWorkout[] | undefined;
  let queue = Promise.resolve();
  function enqueue<T>(operation: () => Promise<T>) {
    const result = queue.then(operation);
    // Keep later edits independent of a failed write.
    queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async function read() {
    records ??= await load(storage, valid);
    return records;
  }

  return {
    load: () => enqueue(read),
    save: (item: SavedWorkout) =>
      enqueue(async () => {
        const current = await read();
        if (!valid(item)) throw new Error('Invalid workout');
        await storage.setItem(keyFor(item.id), JSON.stringify(item));
        const next = current.filter((row) => row.id !== item.id);
        const index = next.findIndex((row) => row.finishedAt <= item.finishedAt);
        next.splice(index === -1 ? next.length : index, 0, item);
        records = next;
        return records;
      }),
    remove: (id: string) =>
      enqueue(async () => {
        const current = await read();
        await storage.removeItem(keyFor(id));
        records = current.filter((row) => row.id !== id);
        return records;
      }),
    rate: (id: string, effort: number) =>
      enqueue(async () => {
        const current = await read();
        const index = current.findIndex((row) => row.id === id);
        if (index === -1 || current[index].effort === effort) return current;
        const updated = { ...current[index], effort };
        await storage.setItem(keyFor(id), JSON.stringify(updated));
        records = current.slice();
        records[index] = updated;
        return records;
      }),
  };
}
