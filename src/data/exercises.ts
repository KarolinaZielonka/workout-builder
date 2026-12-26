import type { Slug } from 'react-native-body-highlighter';

import data from './exercises.json';

export type GroupId = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'glutes' | 'legs';
export type EquipmentClass =
  | 'barbell'
  | 'dumbbell'
  | 'kettlebell'
  | 'cable'
  | 'machine'
  | 'bodyweight';
export type Mechanic = 'compound' | 'isolation';

export type Exercise = {
  id: string;
  name: string;
  group: GroupId;
  equipment: EquipmentClass;
  mechanic: Mechanic;
  muscle: string;
  primary: Slug[];
  secondary: Slug[];
  unit: 'reps' | 'seconds';
  instructions: string[];
  images: string[];
  home: boolean;
};

export const EXERCISES = data as Exercise[];

export const GROUPS: { id: GroupId; slugs: Slug[] }[] = [
  { id: 'chest', slugs: ['chest'] },
  { id: 'back', slugs: ['upper-back', 'lower-back', 'trapezius'] },
  { id: 'shoulders', slugs: ['deltoids'] },
  { id: 'arms', slugs: ['biceps', 'triceps', 'forearm'] },
  { id: 'core', slugs: ['abs', 'obliques'] },
  { id: 'glutes', slugs: ['gluteal'] },
  { id: 'legs', slugs: ['quadriceps', 'hamstring', 'calves', 'adductors'] },
];

export const HOME_EQUIPMENT: EquipmentClass[] = ['bodyweight', 'dumbbell', 'kettlebell'];

export const ALL_EQUIPMENT: EquipmentClass[] = [
  'bodyweight',
  'barbell',
  'dumbbell',
  'kettlebell',
  'machine',
  'cable',
];

const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export function groupForSlug(slug: Slug | undefined): GroupId | undefined {
  return GROUPS.find((group) => slug !== undefined && group.slugs.includes(slug))?.id;
}

const exercisesById = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

export function getExercise(id: string): Exercise | undefined {
  return exercisesById.get(id);
}

export function imageUrls(exercise: Exercise): string[] {
  return exercise.images.map((image) => IMAGE_BASE + image);
}

export function isGroupId(value: string): value is GroupId {
  return GROUPS.some((group) => group.id === value);
}

export function isSelectableEquipment(value: string): value is EquipmentClass {
  return ALL_EQUIPMENT.some((id) => id === value);
}
