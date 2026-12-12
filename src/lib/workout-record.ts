import type { Exercise, GroupId } from '@/data/exercises';
import type { SavedWorkout } from '@/lib/history';
import type { useSession } from '@/lib/session';
import { startingWeight } from '@/lib/weight-steps';

export function workoutRecord(
  startedAt: number,
  groups: GroupId[],
  workout: Exercise[],
  session: ReturnType<typeof useSession>,
  saved: Record<string, number>,
): SavedWorkout {
  const { repsBySet } = session;
  return {
    id: String(startedAt),
    startedAt,
    finishedAt: Date.now(),
    pausedMs: session.pausedMs,
    groups,
    exercises: workout.map((exercise) => {
      const sets = repsBySet[exercise.id] ?? [];
      const reps = sets.filter((value) => value !== null);
      const defaultKg = saved[exercise.id] ?? startingWeight(exercise);
      const weights =
        defaultKg === undefined
          ? undefined
          : sets.flatMap((value, i) =>
              value === null ? [] : [session.kgBySet[exercise.id]?.[i] ?? defaultKg],
            );
      return {
        id: exercise.id,
        name: exercise.name,
        weights,
        setsDone: reps.length,
        setsPlanned: sets.length,
        reps,
      };
    }),
  };
}
