#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SOURCE_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const OUTPUT = path.join(import.meta.dirname, '..', 'src', 'data', 'exercises.json');
const POLISH_NAMES = path.join(import.meta.dirname, '..', 'src', 'i18n', 'exercise-names.pl.json');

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

const CLASS_BY_EQUIPMENT = {
  barbell: 'barbell',
  'e-z curl bar': 'barbell',
  dumbbell: 'dumbbell',
  kettlebells: 'kettlebell',
  cable: 'cable',
  machine: 'machine',
  'body only': 'bodyweight',
};

const CURATED = {
  chest: [
    ['Barbell_Bench_Press_-_Medium_Grip', { name: 'Barbell Bench Press' }],
    ['Barbell_Incline_Bench_Press_-_Medium_Grip', { name: 'Incline Barbell Bench Press' }],
    ['Machine_Bench_Press', { name: 'Machine Chest Press' }],
    ['Butterfly', { name: 'Pec Deck Fly' }],
    ['Cable_Crossover'],
    ['Dumbbell_Bench_Press'],
    ['Incline_Dumbbell_Press'],
    ['Dumbbell_Flyes', { name: 'Dumbbell Fly' }],
    ['Incline_Dumbbell_Flyes', { name: 'Incline Dumbbell Fly', mechanic: 'isolation' }],
    ['Pushups', { name: 'Push-Up' }],
    ['Incline_Push-Up'],
    ['Push-Up_Wide', { name: 'Wide Push-Up' }],
    ['Push-Ups_With_Feet_Elevated', { name: 'Decline Push-Up' }],
    ['One-Arm_Kettlebell_Floor_Press'],
    ['Alternating_Floor_Press', { name: 'Alternating Kettlebell Floor Press' }],
  ],
  back: [
    ['Wide-Grip_Lat_Pulldown'],
    ['Close-Grip_Front_Lat_Pulldown', { name: 'Close-Grip Lat Pulldown' }],
    ['Seated_Cable_Rows', { name: 'Seated Cable Row' }],
    ['Bent_Over_Barbell_Row', { name: 'Bent-Over Barbell Row' }],
    ['Leverage_Iso_Row', { name: 'Machine Row' }],
    ['Barbell_Deadlift'],
    ['Straight-Arm_Pulldown'],
    ['Hyperextensions_Back_Extensions', { name: 'Back Extension', equipment: 'machine' }],
    ['One-Arm_Dumbbell_Row'],
    ['Bent_Over_Two-Dumbbell_Row', { name: 'Bent-Over Dumbbell Row' }],
    ['Dumbbell_Incline_Row', { name: 'Chest-Supported Dumbbell Row' }],
    ['Dumbbell_Shrug'],
    ['Pullups', { name: 'Pull-Up' }],
    ['Chin-Up'],
    ['Inverted_Row', { equipment: 'bodyweight' }],
    ['Superman', { mechanic: 'isolation' }],
    ['One-Arm_Kettlebell_Row'],
    ['Two-Arm_Kettlebell_Row'],
    ['Kettlebell_Sumo_High_Pull'],
  ],
  shoulders: [
    ['Barbell_Shoulder_Press', { name: 'Overhead Barbell Press' }],
    ['Machine_Shoulder_Military_Press', { name: 'Machine Shoulder Press' }],
    ['Face_Pull', { mechanic: 'isolation' }],
    ['Reverse_Machine_Flyes', { name: 'Reverse Pec Deck' }],
    ['Dumbbell_Shoulder_Press'],
    ['Arnold_Dumbbell_Press', { name: 'Arnold Press' }],
    ['Side_Lateral_Raise', { name: 'Lateral Raise' }],
    ['Front_Dumbbell_Raise'],
    ['Reverse_Flyes', { name: 'Rear Delt Fly' }],
    ['Kettlebell_Seated_Press', { name: 'Seated Kettlebell Press' }],
    ['Two-Arm_Kettlebell_Military_Press', { name: 'Two-Arm Kettlebell Press' }],
    ['Alternating_Kettlebell_Press'],
    ['Kettlebell_Arnold_Press'],
  ],
  arms: [
    ['Barbell_Curl'],
    ['EZ-Bar_Curl'],
    ['Standing_Biceps_Cable_Curl', { name: 'Cable Curl' }],
    ['Triceps_Pushdown'],
    ['Triceps_Pushdown_-_Rope_Attachment', { name: 'Rope Triceps Pushdown' }],
    ['EZ-Bar_Skullcrusher', { name: 'EZ-Bar Skull Crusher' }],
    ['Cable_Rope_Overhead_Triceps_Extension', { name: 'Overhead Cable Triceps Extension' }],
    ['Dumbbell_Bicep_Curl'],
    ['Hammer_Curls', { name: 'Hammer Curl' }],
    ['Incline_Dumbbell_Curl'],
    ['Concentration_Curls', { name: 'Concentration Curl' }],
    ['Standing_Dumbbell_Triceps_Extension', { name: 'Overhead Dumbbell Triceps Extension' }],
    ['Tricep_Dumbbell_Kickback', { name: 'Triceps Kickback' }],
    ['Lying_Dumbbell_Tricep_Extension', { name: 'Lying Dumbbell Triceps Extension' }],
    ['Bench_Dips'],
    ['Push-Ups_-_Close_Triceps_Position', { name: 'Close-Grip Push-Up' }],
    ['Dips_-_Triceps_Version', { name: 'Triceps Dip' }],
  ],
  core: [
    ['Cable_Crunch'],
    ['Ab_Crunch_Machine', { name: 'Machine Crunch' }],
    ['Pallof_Press'],
    ['Standing_Cable_Wood_Chop', { name: 'Cable Wood Chop' }],
    ['Dumbbell_Side_Bend', { secondary: ['obliques'] }],
    ['Plank', { unit: 'seconds' }],
    [
      'Side_Bridge',
      {
        name: 'Side Plank',
        unit: 'seconds',
        secondary: ['obliques'],
        instructions: [
          'Lie on your side with your legs straight and stacked, and your elbow on the floor directly under your shoulder.',
          'Tighten your stomach and lift your hips until your body is a straight line from head to feet.',
          'Hold this position and keep breathing. Do not let your hips drop or roll forward.',
          'Lower your hips with control, then repeat on the other side.',
        ],
      },
    ],
    ['Crunches', { name: 'Crunch' }],
    ['Reverse_Crunch'],
    ['Air_Bike', { name: 'Bicycle Crunch', secondary: ['obliques'] }],
    ['Russian_Twist', { secondary: ['obliques'] }],
    ['Dead_Bug'],
    ['Flat_Bench_Lying_Leg_Raise', { name: 'Lying Leg Raise' }],
    ['Kettlebell_Figure_8'],
    ['Kettlebell_Pass_Between_The_Legs', { name: 'Kettlebell Pass Between the Legs' }],
  ],
  glutes: [
    ['Barbell_Hip_Thrust'],
    ['Barbell_Glute_Bridge'],
    ['Pull_Through', { name: 'Cable Pull-Through' }],
    ['One-Legged_Cable_Kickback', { name: 'Cable Glute Kickback' }],
    ['Thigh_Abductor', { name: 'Hip Abduction Machine' }],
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
    ['Butt_Lift_Bridge', { name: 'Glute Bridge' }],
    ['Single_Leg_Glute_Bridge', { name: 'Single-Leg Glute Bridge' }],
    ['Glute_Kickback', { mechanic: 'isolation' }],
    ['Step-up_with_Knee_Raise', { name: 'Step-Up with Knee Raise' }],
    [
      'One-Arm_Kettlebell_Swings',
      {
        name: 'One-Arm Kettlebell Swing',
        muscle: 'glutes',
        primary: ['gluteal'],
        secondary: ['hamstring', 'lower-back'],
        instructions: [
          'Stand with your feet a little wider than your shoulders and the kettlebell on the floor just in front of you.',
          'Push your hips back with a flat back and soft knees, and grip the handle with one hand.',
          'Swing the kettlebell back between your legs, then drive your hips forward hard so it floats up to chest height. Your arm stays relaxed; the power comes from your hips.',
          'Let the kettlebell fall back between your legs as you push your hips back again, and go straight into the next rep.',
          'Do all reps on one side, then switch hands.',
        ],
      },
    ],
  ],
  legs: [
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
    ['Goblet_Squat'],
    ['Dumbbell_Lunges', { name: 'Dumbbell Lunge' }],
    ['Split_Squat_with_Dumbbells', { name: 'Dumbbell Split Squat' }],
    ['Stiff-Legged_Dumbbell_Deadlift', { name: 'Dumbbell Romanian Deadlift' }],
    ['Standing_Dumbbell_Calf_Raise'],
    ['Bodyweight_Squat'],
    ['Bodyweight_Walking_Lunge', { name: 'Walking Lunge', equipment: 'bodyweight' }],
    ['Freehand_Jump_Squat', { name: 'Jump Squat' }],
    ['Front_Squats_With_Two_Kettlebells', { name: 'Double Kettlebell Front Squat' }],
    ['Kettlebell_One-Legged_Deadlift', { name: 'Single-Leg Kettlebell Deadlift' }],
  ],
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
const unclassified = [];
const withoutInstructions = [];
const output = [];

for (const [group, entries] of Object.entries(CURATED)) {
  for (const [id, overrides = {}] of entries) {
    const raw = byId.get(id);
    if (!raw) {
      missing.push(id);
      continue;
    }
    const equipment = overrides.equipment ?? CLASS_BY_EQUIPMENT[raw.equipment];
    if (!equipment) {
      unclassified.push(`${id} (${raw.equipment})`);
      continue;
    }
    const instructions = overrides.instructions ?? raw.instructions;
    if (instructions.length === 0) {
      withoutInstructions.push(id);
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
      instructions,
      images: raw.images,
    });
  }
}

if (unclassified.length > 0) {
  console.error(`Add an equipment override for:\n${unclassified.join('\n')}`);
  process.exit(1);
}

if (withoutInstructions.length > 0) {
  console.error(`Add instructions for:\n${withoutInstructions.join('\n')}`);
  process.exit(1);
}

if (missing.length > 0) {
  console.error(`Not found in the source dataset:\n${missing.join('\n')}`);
  process.exit(1);
}

output.push(...CUSTOM);

const polishNames = JSON.parse(await readFile(POLISH_NAMES, 'utf8'));
const untranslated = output.filter((exercise) => !polishNames[exercise.id]);
if (untranslated.length > 0) {
  console.error(
    `Add a Polish name in ${path.relative(process.cwd(), POLISH_NAMES)} for:\n${untranslated
      .map((exercise) => `${exercise.id} (${exercise.name})`)
      .join('\n')}`,
  );
  process.exit(1);
}

await writeFile(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${output.length} exercises to ${path.relative(process.cwd(), OUTPUT)}`);
