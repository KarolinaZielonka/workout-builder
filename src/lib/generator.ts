import type { Exercise, GroupId, SelectableEquipment } from '@/data/exercises';

export type Prescription = {
  sets: number;
  target: string;
  restSeconds: number;
  startingReps: number;
};

export type WorkoutRequest = {
  groups: GroupId[];
  equipment: SelectableEquipment[];
  count: number;
};

type Random = () => number;

const COMPOUND_FIRST: GroupId[] = ['chest', 'back', 'shoulders', 'glutes', 'legs'];

export const FULL_BODY_GROUPS: GroupId[] = [
  'legs',
  'back',
  'chest',
  'shoulders',
  'glutes',
  'core',
  'arms',
];

const SECONDS_PER_SET = 40;

export const MIN_EXERCISES = 1;
export const MAX_EXERCISES = 7;
export const DEFAULT_EXERCISES = 4;

function isAvailable(exercise: Exercise, equipment: SelectableEquipment[]): boolean {
  return exercise.equipment === 'bodyweight' || equipment.includes(exercise.equipment);
}

function pickRandom<T>(items: T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

function narrow<T>(items: T[], predicate: (item: T) => boolean): T[] {
  const matching = items.filter(predicate);
  return matching.length > 0 ? matching : items;
}

function pickForGroup(
  group: GroupId,
  pool: Exercise[],
  picked: Exercise[],
  random: Random,
): Exercise | undefined {
  const pickedInGroup = picked.filter((exercise) => exercise.group === group);
  const alreadyPicked = new Set(picked);
  let candidates = pool.filter(
    (exercise) => exercise.group === group && !alreadyPicked.has(exercise),
  );
  if (candidates.length === 0) return undefined;

  if (group !== 'core') {
    candidates = narrow(candidates, (exercise) => exercise.equipment !== 'bodyweight');
  }

  const timesUsed = (muscle: string) =>
    pickedInGroup.filter((exercise) => exercise.muscle === muscle).length;
  const leastUsed = Math.min(...candidates.map((exercise) => timesUsed(exercise.muscle)));
  candidates = candidates.filter((exercise) => timesUsed(exercise.muscle) === leastUsed);

  const position = pickedInGroup.length;
  if (position < 2 && COMPOUND_FIRST.includes(group)) {
    candidates = narrow(candidates, (exercise) => exercise.mechanic === 'compound');
  } else if (position >= 2) {
    candidates = narrow(candidates, (exercise) => exercise.mechanic === 'isolation');
  }

  return pickRandom(candidates, random);
}

export function generateWorkout(
  exercises: Exercise[],
  { groups, equipment, count }: WorkoutRequest,
  random: Random = Math.random,
): Exercise[] {
  const pool = exercises.filter((exercise) => isAvailable(exercise, equipment));
  const picked: Exercise[] = [];
  let exhausted = 0;

  for (let turn = 0; picked.length < count && exhausted < groups.length; turn++) {
    const next = pickForGroup(groups[turn % groups.length], pool, picked, random);
    if (next) {
      picked.push(next);
      exhausted = 0;
    } else {
      exhausted++;
    }
  }

  return picked;
}

export function swapExercise(
  exercises: Exercise[],
  workout: Exercise[],
  index: number,
  equipment: SelectableEquipment[],
  random: Random = Math.random,
): Exercise | undefined {
  const current = workout[index];
  const inWorkout = new Set(workout);
  const candidates = exercises.filter(
    (exercise) =>
      exercise.group === current.group &&
      isAvailable(exercise, equipment) &&
      !inWorkout.has(exercise),
  );
  if (candidates.length === 0) return undefined;

  return pickRandom(
    narrow(candidates, (exercise) => exercise.mechanic === current.mechanic),
    random,
  );
}

export function prescribe(exercise: Exercise): Prescription {
  if (exercise.unit === 'seconds') return { sets: 3, target: '30–45 s', restSeconds: 45, startingReps: 30 };
  if (exercise.group === 'core') return { sets: 3, target: '12–15', restSeconds: 45, startingReps: 12 };
  if (exercise.equipment === 'bodyweight') return { sets: 3, target: '8–15', restSeconds: 60, startingReps: 8 };
  if (exercise.mechanic === 'compound') return { sets: 3, target: '8–10', restSeconds: 90, startingReps: 8 };
  return { sets: 3, target: '10–12', restSeconds: 60, startingReps: 10 };
}

export function estimateMinutes(workout: Exercise[]): number {
  const seconds = workout.reduce((total, exercise) => {
    const { sets, restSeconds } = prescribe(exercise);
    return total + sets * (SECONDS_PER_SET + restSeconds);
  }, 0);
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}
