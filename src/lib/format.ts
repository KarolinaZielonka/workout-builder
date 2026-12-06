import type { SavedWorkout } from '@/lib/history';

export function durationMinutes(workout: SavedWorkout): number {
  return Math.max(1, Math.round((workout.finishedAt - workout.startedAt) / 60000));
}

export function formatSets(reps: number[], unit: 'reps' | 'seconds'): string {
  const suffix = unit === 'seconds' ? ' s' : '';
  const allEqual = reps.every((value) => value === reps[0]);
  return (allEqual ? `${reps.length} × ${reps[0]}` : reps.join(', ')) + suffix;
}

export function formatLoad(amount: number, unit: 'reps' | 'seconds', kg?: number): string {
  const work = unit === 'seconds' ? `${amount} s` : `${amount} reps`;
  return kg === undefined ? work : `${work} · ${kg} kg`;
}

export function formatDay(timestamp: number, now: number): string {
  const startOfDay = (value: number) => new Date(value).setHours(0, 0, 0, 0);
  const daysAgo = Math.round((startOfDay(now) - startOfDay(timestamp)) / 86400000);
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return new Date(timestamp).toLocaleDateString('en-GB', {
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
