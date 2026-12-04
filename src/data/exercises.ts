import type { Slug } from 'react-native-body-highlighter';

import data from './exercises.json';

export type GroupId = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'glutes' | 'legs';
export type EquipmentClass = 'gym' | 'dumbbell' | 'bodyweight';
export type EquipmentMode = 'gym' | 'dumbbells' | 'bodyweight';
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
};

export const EXERCISES = data as Exercise[];

export const GROUPS: { id: GroupId; label: string; slugs: Slug[] }[] = [
  { id: 'chest', label: 'Chest', slugs: ['chest'] },
  { id: 'back', label: 'Back', slugs: ['upper-back', 'lower-back', 'trapezius'] },
  { id: 'shoulders', label: 'Shoulders', slugs: ['deltoids'] },
  { id: 'arms', label: 'Arms', slugs: ['biceps', 'triceps', 'forearm'] },
  { id: 'core', label: 'Core', slugs: ['abs', 'obliques'] },
  { id: 'glutes', label: 'Glutes', slugs: ['gluteal'] },
  { id: 'legs', label: 'Legs', slugs: ['quadriceps', 'hamstring', 'calves', 'adductors'] },
];

export const GROUP_LABEL = Object.fromEntries(
  GROUPS.map((group) => [group.id, group.label]),
) as Record<GroupId, string>;

export const EQUIPMENT_MODES: { id: EquipmentMode; label: string }[] = [
  { id: 'gym', label: 'Full gym' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bodyweight', label: 'Bodyweight' },
];

export const EQUIPMENT_LABEL: Record<EquipmentClass, string> = {
  gym: 'Gym equipment',
  dumbbell: 'Dumbbells',
  bodyweight: 'Bodyweight',
};

const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export function groupForSlug(slug: Slug | undefined): GroupId | undefined {
  return GROUPS.find((group) => slug !== undefined && group.slugs.includes(slug))?.id;
}

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES.find((exercise) => exercise.id === id);
}

export function imageUrls(exercise: Exercise): string[] {
  return exercise.images.map((image) => IMAGE_BASE + image);
}

export function isGroupId(value: string): value is GroupId {
  return GROUPS.some((group) => group.id === value);
}

export function isEquipmentMode(value: string | undefined): value is EquipmentMode {
  return EQUIPMENT_MODES.some((mode) => mode.id === value);
}
