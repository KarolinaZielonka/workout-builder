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

const GROUP_BY_MUSCLE = {
  chest: 'chest', shoulders: 'shoulders', abdominals: 'core', glutes: 'glutes',
  biceps: 'arms', triceps: 'arms', forearms: 'arms',
  quadriceps: 'legs', hamstrings: 'legs', calves: 'legs', adductors: 'legs', abductors: 'glutes',
  lats: 'back', 'middle back': 'back', 'lower back': 'back', traps: 'back',
};

// Specialist setups, unsuitable movements and near-duplicate variants.
const EXCLUDED = new Set([
  'Advanced_Kettlebell_Windmill',
  'Alternating_Hang_Clean',
  'Anti-Gravity_Press',
  'Barbell_Shrug_Behind_The_Back',
  'Bent_Over_One-Arm_Long_Bar_Row',
  'Body_Tricep_Press',
  'Bosu_Ball_Cable_Crunch_With_Side_Bends',
  'Bottoms-Up_Clean_From_The_Hang_Position',
  'Bradford_Rocky_Presses',
  'Cable_Internal_Rotation',
  'Cable_Judo_Flip',
  'Cable_Wrist_Curl',
  'Calf-Machine_Shoulder_Shrug',
  'Car_Drivers',
  'Chair_Squat',
  'Close-Grip_EZ-Bar_Curl_with_Band',
  'Close-Grip_Push-Up_off_of_a_Dumbbell',
  'Decline_Push-Up',
  'Double_Kettlebell_Alternating_Hang_Clean',
  'Double_Kettlebell_Jerk',
  'Double_Kettlebell_Windmill',
  'Extended_Range_One-Arm_Kettlebell_Floor_Press',
  'External_Rotation',
  'Finger_Curls',
  'Floor_Glute-Ham_Raise',
  'Gorilla_Chin_Crunch',
  'Hyperextensions_With_No_Hyperextension_Bench',
  'Incline_Dumbbell_Bench_With_Palms_Facing_In',
  'Incline_Push-Up_Medium',
  'Incline_Push-Up_Reverse_Grip',
  'Isometric_Wipers',
  'JM_Press',
  'Janda_Sit-Up',
  'Kettlebell_Dead_Clean',
  'Kettlebell_Hang_Clean',
  'Kettlebell_Pirate_Ships',
  'Kettlebell_Turkish_Get-Up_Lunge_style',
  'Kettlebell_Turkish_Get-Up_Squat_style',
  'Kettlebell_Windmill',
  'Landmine_180s',
  'Leg-Over_Floor_Press',
  'Leg_Lift',
  'Low_Pulley_Row_To_Neck',
  'Lying_Cambered_Barbell_Row',
  'Natural_Glute_Ham_Raise',
  'One-Arm_Kettlebell_Clean',
  'One-Arm_Kettlebell_Clean_and_Jerk',
  'One-Arm_Kettlebell_Jerk',
  'One-Arm_Kettlebell_Military_Press_To_The_Side',
  'One-Arm_Kettlebell_Para_Press',
  'One-Arm_Kettlebell_Split_Jerk',
  'One-Arm_Long_Bar_Row',
  'One-Arm_Open_Palm_Kettlebell_Clean',
  'Pallof_Press_With_Rotation',
  'Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench',
  'Palms-Down_Wrist_Curl_Over_A_Bench',
  'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench',
  'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench',
  'Power_Partials',
  'Prone_Manual_Hamstring',
  'Rocking_Standing_Calf_Raise',
  'Seated_Dumbbell_Palms-Down_Wrist_Curl',
  'Seated_Dumbbell_Palms-Up_Wrist_Curl',
  'Seated_One-Arm_Dumbbell_Palms-Up_Wrist_Curl',
  'Seated_Palm-Up_Barbell_Wrist_Curl',
  'Seated_Palms-Down_Barbell_Wrist_Curl',
  'Seated_Two-Arm_Palms-Up_Low-Pulley_Wrist_Curl',
  'Single-Arm_Push-Up',
  'Smith_Incline_Shoulder_Raise',
  'Smith_Machine_Behind_the_Back_Shrug',
  'Smith_Machine_Decline_Press',
  'Smith_Machine_One-Arm_Upright_Row',
  'Spell_Caster',
  'Standing_Bradford_Press',
  'Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl',
  'Standing_Towel_Triceps_Extension',
  'Stiff_Leg_Barbell_Good_Morning',
  'Straight_Bar_Bench_Mid_Rows',
  'Straight_Raises_on_Incline_Bench',
  'Two-Arm_Kettlebell_Clean',
  'Two-Arm_Kettlebell_Jerk',
  'Wide-Grip_Rear_Pull-Up',
  'Wind_Sprints',
  'Wrist_Rotations_with_Straight_Bar',
]);

// Source equipment describes the load, not supports. Only allow reviewed movements
// that need no bench, bar, rack, partner or other fixtures at home.
const HOME = new Set([
  'custom_dumbbell_floor_press',
  'Kettlebell_Overhead_Triceps_Extension',
  'Pushups',
  'Push-Up_Wide',
  'One-Arm_Kettlebell_Floor_Press',
  'Alternating_Floor_Press',
  'Bent_Over_Two-Dumbbell_Row',
  'Dumbbell_Shrug',
  'Superman',
  'One-Arm_Kettlebell_Row',
  'Two-Arm_Kettlebell_Row',
  'Kettlebell_Sumo_High_Pull',
  'Side_Lateral_Raise',
  'Front_Dumbbell_Raise',
  'Kettlebell_Seated_Press',
  'Two-Arm_Kettlebell_Military_Press',
  'Alternating_Kettlebell_Press',
  'Kettlebell_Arnold_Press',
  'Dumbbell_Bicep_Curl',
  'Hammer_Curls',
  'Standing_Dumbbell_Triceps_Extension',
  'Tricep_Dumbbell_Kickback',
  'Push-Ups_-_Close_Triceps_Position',
  'Dumbbell_Side_Bend',
  'Plank',
  'Side_Bridge',
  'Crunches',
  'Reverse_Crunch',
  'Air_Bike',
  'Dead_Bug',
  'Kettlebell_Figure_8',
  'Kettlebell_Pass_Between_The_Legs',
  'Dumbbell_Rear_Lunge',
  'Butt_Lift_Bridge',
  'Single_Leg_Glute_Bridge',
  'Glute_Kickback',
  'One-Arm_Kettlebell_Swings',
  'Goblet_Squat',
  'Dumbbell_Lunges',
  'Stiff-Legged_Dumbbell_Deadlift',
  'Bodyweight_Squat',
  'Bodyweight_Walking_Lunge',
  'Freehand_Jump_Squat',
  'Front_Squats_With_Two_Kettlebells',
  'Kettlebell_One-Legged_Deadlift',
  'custom_pike_push_up',
  'custom_prone_w_raise',
  'custom_shoulder_taps',
  'Alternate_Hammer_Curl',
  'Alternate_Heel_Touchers',
  'Alternating_Deltoid_Raise',
  'Alternating_Kettlebell_Row',
  'Bent-Knee_Hip_Raise',
  'Bent_Over_Two-Dumbbell_Row_With_Palms_In',
  'Body-Up',
  'Bottoms_Up',
  'Butt-Ups',
  'Clock_Push-Up',
  'Cocoons',
  'Cross-Body_Crunch',
  'Cross_Body_Hammer_Curl',
  'Crunch_-_Hands_Overhead',
  'Double_Kettlebell_Push_Press',
  'Dumbbell_Alternate_Bicep_Curl',
  'Dumbbell_Raise',
  'Dumbbell_Scaption',
  'Dumbbell_Squat',
  'Elbow_to_Knee',
  'Frog_Sit-Ups',
  'Front_Two-Dumbbell_Raise',
  'Jackknife_Sit-Up',
  'Kettlebell_Seesaw_Press',
  'Kettlebell_Thruster',
  'Leg_Pull-In',
  'Lunge_Pass_Through',
  'Oblique_Crunches',
  'Oblique_Crunches_-_On_The_Floor',
  'One-Arm_Kettlebell_Push_Press',
  'Plie_Dumbbell_Squat',
  'Push_Up_to_Side_Plank',
  'Pushups_Close_and_Wide_Hand_Positions',
  'Side_Laterals_to_Front_Raise',
  'Single_Dumbbell_Raise',
  'Spider_Crawl',
  'Standing_Alternating_Dumbbell_Press',
  'Standing_Bent-Over_One-Arm_Dumbbell_Triceps_Extension',
  'Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension',
  'Standing_Concentration_Curl',
  'Standing_Dumbbell_Press',
  'Standing_Dumbbell_Upright_Row',
  'Standing_One-Arm_Dumbbell_Triceps_Extension',
  'Tuck_Crunch',
]);

function eligible(raw) {
  return raw.category === 'strength' &&
    (raw.level === 'beginner' ||
      (raw.level === 'intermediate' && ['body only', 'kettlebells'].includes(raw.equipment))) &&
    CLASS_BY_EQUIPMENT[raw.equipment] && GROUP_BY_MUSCLE[raw.primaryMuscles[0]] &&
    raw.instructions.length && raw.images.length >= 2 && !EXCLUDED.has(raw.id);
}

// Preserve existing IDs, group assignments and corrections across upstream updates.
const OVERRIDES = {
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
    ['Kettlebell_Overhead_Triceps_Extension'],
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
    id: 'custom_dumbbell_floor_press',
    name: 'Dumbbell Floor Press',
    group: 'chest',
    equipment: 'dumbbell',
    mechanic: 'compound',
    muscle: 'chest',
    primary: ['chest'],
    secondary: ['triceps', 'deltoids'],
    unit: 'reps',
    instructions: [
      'Lie on your back with your knees bent and feet flat on the floor. Hold a dumbbell in each hand above your chest.',
      'Bend your elbows and lower the weights until your upper arms gently touch the floor. Keep your wrists above your elbows.',
      'Pause, then press the dumbbells back up without bouncing your arms off the floor.',
    ],
    images: [],
  },
  {
    id: 'custom_prone_w_raise',
    name: 'Prone W Raise',
    group: 'back',
    equipment: 'bodyweight',
    mechanic: 'isolation',
    muscle: 'middle back',
    primary: ['upper-back'],
    secondary: ['deltoids'],
    unit: 'reps',
    instructions: [
      'Lie face down with your neck neutral. Bend your elbows to form a W with your arms, thumbs pointing up.',
      'Draw your shoulder blades together and lift your elbows and hands slightly off the floor. Keep your chest and hips down.',
      'Pause briefly, then lower your arms slowly.',
    ],
    images: [],
  },
  {
    id: 'custom_shoulder_taps',
    name: 'Plank Shoulder Taps',
    group: 'shoulders',
    equipment: 'bodyweight',
    mechanic: 'compound',
    muscle: 'shoulders',
    primary: ['deltoids'],
    secondary: ['abs', 'triceps'],
    unit: 'reps',
    instructions: [
      'Start in a high plank with your hands under your shoulders and feet slightly wider than your hips.',
      'Keep your hips level as you lift one hand to touch the opposite shoulder.',
      'Return your hand to the floor and switch sides. Count one tap on each side as one repetition.',
    ],
    images: [],
  },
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

const entriesByGroup = structuredClone(OVERRIDES);
const known = new Set([...Object.values(OVERRIDES).flat().map(([id]) => id), ...CUSTOM.map(x => x.id)]);
for (const raw of source) {
  if (known.has(raw.id) || !eligible(raw)) continue;
  const group = GROUP_BY_MUSCLE[raw.primaryMuscles[0]];
  entriesByGroup[group].push([raw.id]);
  known.add(raw.id);
}

for (const [group, entries] of Object.entries(entriesByGroup)) {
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
for (const exercise of output) {
  exercise.home = HOME.has(exercise.id);
}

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
