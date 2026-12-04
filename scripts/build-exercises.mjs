#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SOURCE_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const OUTPUT = path.join(import.meta.dirname, '..', 'src', 'data', 'exercises.json');

const SLUG_BY_MUSCLE = {
  abdominals: 'abs',
  abductors: 'gluteal',
  adductors: 'adductors',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearm',
  glutes: 'gluteal',
  hamstrings: 'hamstring',
  lats: 'upper-back',
  'lower back': 'lower-back',
  'middle back': 'upper-back',
  neck: 'neck',
  quadriceps: 'quadriceps',
  shoulders: 'deltoids',
  traps: 'trapezius',
  triceps: 'triceps',
};

const CURATED = {
  chest: {
    gym: [
      ['Barbell_Bench_Press_-_Medium_Grip', { name: 'Barbell Bench Press' }],
      ['Barbell_Incline_Bench_Press_-_Medium_Grip', { name: 'Incline Barbell Bench Press' }],
      ['Machine_Bench_Press', { name: 'Machine Chest Press' }],
      ['Butterfly', { name: 'Pec Deck Fly' }],
      ['Cable_Crossover'],
    ],
    dumbbell: [
      ['Dumbbell_Bench_Press'],
      ['Incline_Dumbbell_Press'],
      ['Dumbbell_Flyes', { name: 'Dumbbell Fly' }],
      ['Incline_Dumbbell_Flyes', { name: 'Incline Dumbbell Fly', mechanic: 'isolation' }],
    ],
    bodyweight: [
      ['Pushups', { name: 'Push-Up' }],
      ['Incline_Push-Up'],
      ['Push-Up_Wide', { name: 'Wide Push-Up' }],
      ['Push-Ups_With_Feet_Elevated', { name: 'Decline Push-Up' }],
    ],
  },
  back: {
    gym: [
      ['Wide-Grip_Lat_Pulldown'],
      ['Close-Grip_Front_Lat_Pulldown', { name: 'Close-Grip Lat Pulldown' }],
      ['Seated_Cable_Rows', { name: 'Seated Cable Row' }],
      ['Bent_Over_Barbell_Row', { name: 'Bent-Over Barbell Row' }],
      ['Leverage_Iso_Row', { name: 'Machine Row' }],
      ['Barbell_Deadlift'],
      ['Straight-Arm_Pulldown'],
      ['Hyperextensions_Back_Extensions', { name: 'Back Extension' }],
    ],
    dumbbell: [
      ['One-Arm_Dumbbell_Row'],
      ['Bent_Over_Two-Dumbbell_Row', { name: 'Bent-Over Dumbbell Row' }],
      ['Dumbbell_Incline_Row', { name: 'Chest-Supported Dumbbell Row' }],
      ['Dumbbell_Shrug'],
    ],
    bodyweight: [
      ['Pullups', { name: 'Pull-Up' }],
      ['Chin-Up'],
      ['Inverted_Row'],
      ['Superman', { mechanic: 'isolation' }],
    ],
  },
  shoulders: {
    gym: [
      ['Barbell_Shoulder_Press', { name: 'Overhead Barbell Press' }],
      ['Machine_Shoulder_Military_Press', { name: 'Machine Shoulder Press' }],
      ['Face_Pull', { mechanic: 'isolation' }],
      ['Reverse_Machine_Flyes', { name: 'Reverse Pec Deck' }],
    ],
    dumbbell: [
      ['Dumbbell_Shoulder_Press'],
      ['Arnold_Dumbbell_Press', { name: 'Arnold Press' }],
      ['Side_Lateral_Raise', { name: 'Lateral Raise' }],
      ['Front_Dumbbell_Raise'],
      ['Reverse_Flyes', { name: 'Rear Delt Fly' }],
    ],
    bodyweight: [],
  },
  arms: {
    gym: [
      ['Barbell_Curl'],
      ['EZ-Bar_Curl'],
      ['Standing_Biceps_Cable_Curl', { name: 'Cable Curl' }],
      ['Triceps_Pushdown'],
      ['Triceps_Pushdown_-_Rope_Attachment', { name: 'Rope Triceps Pushdown' }],
      ['EZ-Bar_Skullcrusher', { name: 'EZ-Bar Skull Crusher' }],
      ['Cable_Rope_Overhead_Triceps_Extension', { name: 'Overhead Cable Triceps Extension' }],
    ],
    dumbbell: [
      ['Dumbbell_Bicep_Curl'],
      ['Hammer_Curls', { name: 'Hammer Curl' }],
      ['Incline_Dumbbell_Curl'],
      ['Concentration_Curls', { name: 'Concentration Curl' }],
      ['Standing_Dumbbell_Triceps_Extension', { name: 'Overhead Dumbbell Triceps Extension' }],
      ['Tricep_Dumbbell_Kickback', { name: 'Triceps Kickback' }],
      ['Lying_Dumbbell_Tricep_Extension', { name: 'Lying Dumbbell Triceps Extension' }],
    ],
    bodyweight: [
      ['Bench_Dips'],
      ['Push-Ups_-_Close_Triceps_Position', { name: 'Close-Grip Push-Up' }],
      ['Dips_-_Triceps_Version', { name: 'Triceps Dip' }],
    ],
  },
  core: {
    gym: [
      ['Cable_Crunch'],
      ['Ab_Crunch_Machine', { name: 'Machine Crunch' }],
      ['Pallof_Press'],
      ['Standing_Cable_Wood_Chop', { name: 'Cable Wood Chop' }],
    ],
    dumbbell: [['Dumbbell_Side_Bend', { secondary: ['obliques'] }]],
    bodyweight: [
      ['Plank', { unit: 'seconds' }],
      ['Side_Bridge', { name: 'Side Plank', unit: 'seconds', secondary: ['obliques'] }],
      ['Crunches', { name: 'Crunch' }],
      ['Reverse_Crunch'],
      ['Air_Bike', { name: 'Bicycle Crunch', secondary: ['obliques'] }],
      ['Russian_Twist', { secondary: ['obliques'] }],
      ['Dead_Bug'],
      ['Flat_Bench_Lying_Leg_Raise', { name: 'Lying Leg Raise' }],
    ],
  },
  glutes: {
    gym: [
      ['Barbell_Hip_Thrust'],
      ['Barbell_Glute_Bridge'],
      ['Pull_Through', { name: 'Cable Pull-Through' }],
      ['One-Legged_Cable_Kickback', { name: 'Cable Glute Kickback' }],
      ['Thigh_Abductor', { name: 'Hip Abduction Machine' }],
    ],
    dumbbell: [
      [
        'Dumbbell_Rear_Lunge',
        {
          name: 'Dumbbell Reverse Lunge',
          muscle: 'glutes',
          primary: ['gluteal'],
          secondary: ['quadriceps', 'hamstring'],
        },
      ],
      [
        'Dumbbell_Step_Ups',
        {
          name: 'Dumbbell Step-Up',
          muscle: 'glutes',
          primary: ['gluteal'],
          secondary: ['quadriceps', 'hamstring'],
        },
      ],
    ],
    bodyweight: [
      ['Butt_Lift_Bridge', { name: 'Glute Bridge' }],
      ['Single_Leg_Glute_Bridge', { name: 'Single-Leg Glute Bridge' }],
      ['Glute_Kickback', { mechanic: 'isolation' }],
      ['Step-up_with_Knee_Raise', { name: 'Step-Up with Knee Raise' }],
    ],
  },
  legs: {
    gym: [
      ['Barbell_Squat'],
      ['Leg_Press'],
      ['Hack_Squat'],
      ['Romanian_Deadlift'],
      ['Leg_Extensions', { name: 'Leg Extension' }],
      ['Lying_Leg_Curls', { name: 'Lying Leg Curl' }],
      ['Seated_Leg_Curl'],
      ['Standing_Calf_Raises', { name: 'Standing Calf Raise' }],
      ['Seated_Calf_Raise'],
      ['Thigh_Adductor', { name: 'Hip Adduction Machine' }],
    ],
    dumbbell: [
      ['Goblet_Squat'],
      ['Dumbbell_Lunges', { name: 'Dumbbell Lunge' }],
      ['Split_Squat_with_Dumbbells', { name: 'Dumbbell Split Squat' }],
      ['Stiff-Legged_Dumbbell_Deadlift', { name: 'Dumbbell Romanian Deadlift' }],
      ['Standing_Dumbbell_Calf_Raise'],
    ],
    bodyweight: [
      ['Bodyweight_Squat'],
      ['Bodyweight_Walking_Lunge', { name: 'Walking Lunge' }],
      ['Freehand_Jump_Squat', { name: 'Jump Squat' }],
    ],
  },
};

const CUSTOM = [
  {
    id: 'custom_pike_push_up',
    name: 'Pike Push-Up',
    group: 'shoulders',
    equipment: 'bodyweight',
    mechanic: 'compound',
    muscle: 'shoulders',
    primary: ['deltoids'],
    secondary: ['triceps', 'chest'],
    unit: 'reps',
    instructions: [
      'Start in a push-up position, then walk your feet toward your hands until your hips are high and your body forms an upside-down V.',
      'Keep your legs and arms straight and your head between your arms, looking at your feet.',
      'Bend your elbows and lower the top of your head toward the floor, slightly in front of your hands.',
      'Press back up until your arms are straight. Keep your hips high the whole time.',
    ],
    images: [],
  },
];

const unique = (items) => [...new Set(items)];

async function loadSource(file) {
  if (file) return JSON.parse(await readFile(file, 'utf8'));
  const response = await fetch(SOURCE_URL);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  return response.json();
}

const source = await loadSource(process.argv[2]);
const byId = new Map(source.map((exercise) => [exercise.id, exercise]));
const missing = [];
const output = [];

for (const [group, byEquipment] of Object.entries(CURATED)) {
  for (const [equipment, entries] of Object.entries(byEquipment)) {
    for (const [id, overrides = {}] of entries) {
      const raw = byId.get(id);
      if (!raw) {
        missing.push(id);
        continue;
      }
      const primary = unique(raw.primaryMuscles.map((muscle) => SLUG_BY_MUSCLE[muscle]));
      const secondary = unique([
        ...raw.secondaryMuscles.map((muscle) => SLUG_BY_MUSCLE[muscle]),
        ...(overrides.secondary ?? []),
      ]);
      const resolvedPrimary = overrides.primary ?? primary;
      output.push({
        id,
        name: overrides.name ?? raw.name,
        group,
        equipment,
        mechanic: overrides.mechanic ?? raw.mechanic ?? 'isolation',
        muscle: overrides.muscle ?? raw.primaryMuscles[0],
        primary: resolvedPrimary,
        secondary: (overrides.primary ? overrides.secondary : secondary).filter(
          (slug) => !resolvedPrimary.includes(slug),
        ),
        unit: overrides.unit ?? 'reps',
        instructions: raw.instructions,
        images: raw.images,
      });
    }
  }
}

if (missing.length > 0) {
  console.error(`Not found in the source dataset:\n${missing.join('\n')}`);
  process.exit(1);
}

output.push(...CUSTOM);
await writeFile(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${output.length} exercises to ${path.relative(process.cwd(), OUTPUT)}`);
