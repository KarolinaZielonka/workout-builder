import { durationMinutes } from '@/lib/format';
import type { SavedWorkout } from '@/lib/history';

const DAYS_IN_WEEK = 7;

export type WeekDay = {
  startsAt: number;
  workoutId: string | undefined;
  isToday: boolean;
};

export type WeekStats = {
  count: number;
  minutes: number;
  days: WeekDay[];
};

export function weekStats(workouts: SavedWorkout[], now: number): WeekStats {
  const today = new Date(now);
  const daysSinceMonday = (today.getDay() + 6) % DAYS_IN_WEEK;
  const dayStart = (index: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - daysSinceMonday + index,
    ).getTime();
  const starts = Array.from({ length: DAYS_IN_WEEK + 1 }, (_, index) => dayStart(index));

  const thisWeek: SavedWorkout[] = [];
  // History is newest first, so older weeks never need to be traversed.
  for (const workout of workouts) {
    if (workout.finishedAt < starts[0]) break;
    if (workout.finishedAt < starts[DAYS_IN_WEEK]) thisWeek.push(workout);
  }

  return {
    count: thisWeek.length,
    minutes: thisWeek.reduce((total, workout) => total + durationMinutes(workout), 0),
    days: starts.slice(0, DAYS_IN_WEEK).map((startsAt, index) => ({
      startsAt,
      workoutId: thisWeek.find(
        (workout) => workout.finishedAt >= startsAt && workout.finishedAt < starts[index + 1],
      )?.id,
      isToday: index === daysSinceMonday,
    })),
  };
}
