import type { Exercise } from '@/data/exercises';

const MAX_KG = 300;
const MIN_KG = 0.5;
const DRAG_STEP_KG = 0.5;
const DRAG_PIXELS_PER_STEP = 8;
const DRAG_ACCELERATION = 1.3;

export function parseWeight(input: string): number | undefined {
  const text = input.trim().replace(',', '.');
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return undefined;
  const kg = Number(text);
  return kg >= MIN_KG && kg <= MAX_KG ? kg : undefined;
}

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

export function stepWeight(kg: number, direction: 1 | -1): number {
  return Math.min(MAX_KG, Math.max(MIN_KG, Math.round((kg + direction) * 100) / 100));
}

export function dragWeight(kg: number, translationX: number): number {
  'worklet';
  const steps = Math.round(
    Math.sign(translationX) *
      Math.pow(Math.abs(translationX) / DRAG_PIXELS_PER_STEP, DRAG_ACCELERATION),
  );
  const snapped = Math.round((kg + steps * DRAG_STEP_KG) * 100) / 100;
  return Math.min(MAX_KG, Math.max(MIN_KG, snapped));
}
