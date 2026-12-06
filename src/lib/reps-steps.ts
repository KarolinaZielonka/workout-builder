import type { Exercise } from '@/data/exercises';

const MAX_REPS = 50;
const SECONDS_STEP = 5;
const MAX_SECONDS = 300;

export function stepReps(exercise: Exercise, value: number, direction: 1 | -1): number {
  const [step, max] = exercise.unit === 'seconds' ? [SECONDS_STEP, MAX_SECONDS] : [1, MAX_REPS];
  return Math.min(max, Math.max(step, value + direction * step));
}
