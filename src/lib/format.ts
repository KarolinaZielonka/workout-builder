import { GROUPS, type GroupId } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import type { SavedExercise, SavedWorkout } from '@/lib/history';

export function groupsTitle(t: Translations, groups: GroupId[]): string {
  if (groups.length === GROUPS.length) return t.fullBody;
  return groups.map((group) => t.group[group]).join(' · ');
}

export function durationMinutes(workout: SavedWorkout): number {
  return Math.max(
    1,
    Math.round((workout.finishedAt - workout.startedAt - (workout.pausedMs ?? 0)) / 60000),
  );
}

export function formatSets(reps: number[], unit: 'reps' | 'seconds'): string {
  const suffix = unit === 'seconds' ? ' s' : '';
  const allEqual = reps.every((value) => value === reps[0]);
  return (allEqual ? `${reps.length} × ${reps[0]}` : reps.join(', ')) + suffix;
}

export function formatLoad(
  t: Translations,
  amount: number,
  unit: 'reps' | 'seconds',
  kg?: number,
): string {
  const work = t.load(amount, unit);
  return kg === undefined ? work : `${work} · ${t.kg(kg)}`;
}

export function compactLoad(
  t: Translations,
  target: { reps: number; kg?: number },
  unit: 'reps' | 'seconds',
) {
  return target.kg === undefined || unit === 'seconds'
    ? formatLoad(t, target.reps, unit, target.kg)
    : `${target.reps} × ${t.kg(target.kg)}`;
}

export function formatMonth(t: Translations, timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' });
}

export function formatDay(t: Translations, timestamp: number, now: number): string {
  const startOfDay = (value: number) => new Date(value).setHours(0, 0, 0, 0);
  const daysAgo = Math.round((startOfDay(now) - startOfDay(timestamp)) / 86400000);
  if (daysAgo === 0) return t.today;
  if (daysAgo === 1) return t.yesterday;
  return new Date(timestamp).toLocaleDateString(t.locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatPerformance(t: Translations, row: SavedExercise, unit: 'seconds' | 'reps') {
  const { reps, weights, kg } = row;
  if (!reps?.length) return t.of(row.setsDone, row.setsPlanned);
  if (weights?.length && weights.some((value) => value !== weights[0])) {
    return reps.map((value, i) => formatLoad(t, value, unit, weights[i])).join('  /  ');
  }
  const weight = weights?.[0] ?? kg;
  return [formatSets(reps, unit), weight === undefined ? undefined : t.kg(weight)]
    .filter(Boolean)
    .join(' · ');
}
