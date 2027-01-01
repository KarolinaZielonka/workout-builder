import { getExercise } from '@/data/exercises';
import { STRETCHES } from '@/data/stretches';
import type { SavedWorkout } from '@/lib/history';
import { buildRoutine, seededRandom, type StretchStep } from '@/lib/stretching';

export function routineFor(record: SavedWorkout): StretchStep[] {
  const trained = record.exercises
    .filter((row) => row.setsDone > 0)
    .flatMap((row) => getExercise(row.id)?.group ?? []);
  const groups = trained.length ? trained : record.groups;
  return buildRoutine(STRETCHES, groups, seededRandom(record.startedAt));
}
