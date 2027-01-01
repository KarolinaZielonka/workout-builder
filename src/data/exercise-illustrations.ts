export const ILLUSTRATION_SOURCE_URL = 'https://github.com/everkinetic/data';

export type ExerciseIllustration = { start: number; end: number };

const ILLUSTRATIONS: Record<string, ExerciseIllustration> = {
  'Barbell_Bench_Press_-_Medium_Grip': {
    start: require('@/assets/exercises/bench-press-start.svg'),
    end: require('@/assets/exercises/bench-press-end.svg'),
  },
  Barbell_Deadlift: {
    start: require('@/assets/exercises/deadlift-start.svg'),
    end: require('@/assets/exercises/deadlift-end.svg'),
  },
  Pullups: {
    start: require('@/assets/exercises/pull-up-start.svg'),
    end: require('@/assets/exercises/pull-up-end.svg'),
  },
  Pushups: {
    start: require('@/assets/exercises/push-up-start.svg'),
    end: require('@/assets/exercises/push-up-end.svg'),
  },
};

export function getExerciseIllustration(id: string): ExerciseIllustration | undefined {
  return ILLUSTRATIONS[id];
}
