import type { GroupId } from './exercises';

export type Stretch = {
  id: StretchId;
  groups: GroupId[];
  sides: 1 | 2;
};

export type StretchId = (typeof STRETCH_IDS)[number];

export const STRETCH_IDS = [
  'butterfly',
  'cobra',
  'kneeling-hip-flexor',
  'cross-body-shoulder',
  'overhead-triceps',
  'standing-quad',
  'seated-figure-four',
  'childs-pose',
  'seated-hamstring',
  'standing-calf',
  'standing-chest',
  'standing-side-bend',
  'wrist-flexor',
  'seated-spinal-twist',
  'knee-to-chest',
  'neck-side',
  'overhead-reach',
  'wrist-extensor',
  'double-knee-to-chest',
] as const;

export const STRETCHES: Stretch[] = [
  { id: 'butterfly', groups: ['legs'], sides: 1 },
  { id: 'cobra', groups: ['core', 'chest'], sides: 1 },
  { id: 'kneeling-hip-flexor', groups: ['legs'], sides: 2 },
  { id: 'cross-body-shoulder', groups: ['shoulders'], sides: 2 },
  { id: 'overhead-triceps', groups: ['arms'], sides: 2 },
  { id: 'standing-quad', groups: ['legs'], sides: 2 },
  { id: 'seated-figure-four', groups: ['glutes'], sides: 2 },
  { id: 'childs-pose', groups: ['back'], sides: 1 },
  { id: 'seated-hamstring', groups: ['legs'], sides: 2 },
  { id: 'standing-calf', groups: ['legs'], sides: 2 },
  { id: 'standing-chest', groups: ['chest'], sides: 1 },
  { id: 'standing-side-bend', groups: ['core'], sides: 2 },
  { id: 'wrist-flexor', groups: ['arms'], sides: 2 },
  { id: 'seated-spinal-twist', groups: ['back'], sides: 2 },
  { id: 'knee-to-chest', groups: ['glutes'], sides: 2 },
  { id: 'neck-side', groups: ['shoulders'], sides: 2 },
  { id: 'overhead-reach', groups: ['shoulders', 'back'], sides: 1 },
  { id: 'wrist-extensor', groups: ['arms'], sides: 2 },
  { id: 'double-knee-to-chest', groups: ['glutes', 'back'], sides: 1 },
];
