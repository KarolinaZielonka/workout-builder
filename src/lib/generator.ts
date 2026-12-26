import type { Exercise, GroupId, EquipmentClass } from '@/data/exercises';

export type Prescription = {
  sets: number;
  target: string;
  restSeconds: number;
  startingReps: number;
};

export type WorkoutLocation = 'home' | 'gym';

export type WorkoutRequest = {
  location?: WorkoutLocation;
  groups: GroupId[];
  equipment: EquipmentClass[];
  count: number;
  minutes?: number;
};

export type Plan = {
  workout: Exercise[];
  sets: number;
  isShort: boolean;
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
const MAX_TIMED_EXERCISES = 12;

export const TIME_OPTIONS = [15, 30, 45, 60];
export const DEFAULT_MINUTES = 30;

export const DEFAULT_SETS = 3;
const REDUCED_SETS = 2;
const UNUSED_TIME_NOTICE_SECONDS = 300;

export function isAvailable(
  exercise: Exercise,
  equipment: EquipmentClass[],
  location: WorkoutLocation = 'gym',
): boolean {
  return equipment.includes(exercise.equipment) && (location === 'gym' || exercise.home);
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

function pickWhile(
  pool: Exercise[],
  groups: GroupId[],
  random: Random,
  canAdd: (picked: Exercise[], next: Exercise) => boolean,
): { picked: Exercise[]; ranOut: boolean } {
  const picked: Exercise[] = [];
  let exhausted = 0;

  for (let turn = 0; exhausted < groups.length; turn++) {
    const next = pickForGroup(groups[turn % groups.length], pool, picked, random);
    if (!next) {
      exhausted++;
    } else if (canAdd(picked, next)) {
      picked.push(next);
      exhausted = 0;
    } else {
      return { picked, ranOut: false };
    }
  }

  return { picked, ranOut: true };
}

export function generatePlan(
  exercises: Exercise[],
  { groups, equipment, count, minutes, location }: WorkoutRequest,
  random: Random = Math.random,
): Plan {
  // Start shorter full-body plans with lower body, push and pull. Rotate accessory work.
  if (
    groups.length === FULL_BODY_GROUPS.length &&
    FULL_BODY_GROUPS.every((group) => groups.includes(group))
  ) {
    const lower: GroupId[] = random() < 0.5 ? ['legs', 'glutes'] : ['glutes', 'legs'];
    const push: GroupId[] = random() < 0.5 ? ['chest', 'shoulders'] : ['shoulders', 'chest'];
    const accessory: GroupId[] = random() < 0.5 ? ['core', 'arms'] : ['arms', 'core'];
    groups = [lower[0], 'back', push[0], accessory[0], lower[1], push[1], accessory[1]];
  }
  const pool = exercises.filter((exercise) => isAvailable(exercise, equipment, location));

  if (minutes === undefined) {
    const { picked } = pickWhile(pool, groups, random, (current) => current.length < count);
    return { workout: picked, sets: DEFAULT_SETS, isShort: picked.length < count };
  }

  const budget = minutes * 60;
  const fill = (sets: number): Plan => {
    const { picked, ranOut } = pickWhile(
      pool,
      groups,
      random,
      (current, next) =>
        current.length < MAX_TIMED_EXERCISES && workoutSeconds([...current, next], sets) <= budget,
    );
    const unused = budget - workoutSeconds(picked, sets);
    return { workout: picked, sets, isShort: ranOut && unused >= UNUSED_TIME_NOTICE_SECONDS };
  };

  const full = fill(DEFAULT_SETS);
  const coversEveryArea = full.workout.length >= groups.length;
  return coversEveryArea || full.isShort ? full : fill(REDUCED_SETS);
}

export function swapExercise(
  exercises: Exercise[],
  workout: Exercise[],
  index: number,
  equipment: EquipmentClass[],
  random: Random = Math.random,
  location: WorkoutLocation = 'gym',
): Exercise | undefined {
  const current = workout[index];
  const inWorkout = new Set(workout);
  const candidates = exercises.filter(
    (exercise) =>
      exercise.group === current.group &&
      isAvailable(exercise, equipment, location) &&
      !inWorkout.has(exercise),
  );
  if (candidates.length === 0) return undefined;

  return pickRandom(
    narrow(candidates, (exercise) => exercise.mechanic === current.mechanic),
    random,
  );
}

export function prescribe(exercise: Exercise, sets = DEFAULT_SETS): Prescription {
  if (exercise.unit === 'seconds')
    return { sets, target: '30–45 s', restSeconds: 45, startingReps: 30 };
  if (exercise.group === 'core')
    return { sets, target: '12–15', restSeconds: 45, startingReps: 12 };
  if (exercise.equipment === 'bodyweight')
    return { sets, target: '8–15', restSeconds: 60, startingReps: 8 };
  if (exercise.mechanic === 'compound')
    return { sets, target: '8–10', restSeconds: 90, startingReps: 8 };
  return { sets, target: '10–12', restSeconds: 60, startingReps: 10 };
}

function workoutSeconds(workout: Exercise[], sets: number): number {
  return workout.reduce(
    (total, exercise) => total + sets * (SECONDS_PER_SET + prescribe(exercise).restSeconds),
    0,
  );
}

export function estimateMinutes(workout: Exercise[], sets = DEFAULT_SETS): number {
  return Math.max(5, Math.round(workoutSeconds(workout, sets) / 60 / 5) * 5);
}
