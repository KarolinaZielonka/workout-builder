import type { Exercise } from '@/data/exercises';

const LIGHT_DUMBBELL_LIMIT = 10;
const MAX_KG = 300;
const DRAG_STEP_KG = 0.5;
const DRAG_PIXELS_PER_STEP = 8;
const DRAG_ACCELERATION = 1.3;

export function startingWeight(exercise: Exercise): number | undefined {
  const isCompound = exercise.mechanic === 'compound';
  switch (exercise.equipment) {
    case 'barbell':
      return isCompound ? 20 : 10;
    case 'dumbbell':
      return isCompound ? 5 : 3;
    case 'kettlebell':
      return 8;
    case 'cable':
    case 'machine':
      return 10;
    case 'bodyweight':
      return undefined;
  }
}

export function stepWeight(exercise: Exercise, kg: number, direction: 1 | -1): number {
  const isLightDumbbell =
    exercise.equipment === 'dumbbell' &&
    (direction === 1 ? kg < LIGHT_DUMBBELL_LIMIT : kg <= LIGHT_DUMBBELL_LIMIT);
  const step = isLightDumbbell ? 1 : 2.5;
  return Math.min(MAX_KG, Math.max(step, kg + direction * step));
}

export function dragWeight(kg: number, translationX: number): number {
  'worklet';
  const steps = Math.round(
    Math.sign(translationX) *
      Math.pow(Math.abs(translationX) / DRAG_PIXELS_PER_STEP, DRAG_ACCELERATION),
  );
  const snapped = Math.round((kg + steps * DRAG_STEP_KG) / DRAG_STEP_KG) * DRAG_STEP_KG;
  return Math.min(MAX_KG, Math.max(DRAG_STEP_KG, snapped));
}
