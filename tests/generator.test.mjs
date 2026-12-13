import assert from 'node:assert/strict';
import test from 'node:test';

import exercises from '../src/data/exercises.json' with { type: 'json' };
import { FULL_BODY_GROUPS, generatePlan, prescribe, swapExercise } from '../src/lib/generator.ts';
import { dragWeight, stepWeight } from '../src/lib/weight-steps.ts';

test('time-limited plans respect equipment, avoid duplicates and stay in budget', () => {
  for (const minutes of [15, 30, 45, 60]) {
    const { workout, sets } = generatePlan(
      exercises,
      { groups: FULL_BODY_GROUPS, equipment: ['dumbbell'], minutes, count: 4 },
      () => 0.6,
    );
    assert.ok(workout.length);
    assert.equal(new Set(workout.map((item) => item.id)).size, workout.length);
    assert.ok(workout.every((item) => item.equipment === 'dumbbell'));
    const duration = workout.reduce(
      (sum, item) => sum + sets * (40 + prescribe(item).restSeconds),
      0,
    );
    assert.ok(duration <= minutes * 60);
  }
});

test('swapping preserves the selected area and cannot repeat an existing exercise', () => {
  const request = { groups: ['chest', 'back', 'legs'], equipment: ['dumbbell'], count: 3 };
  const { workout } = generatePlan(exercises, request, () => 0);
  assert.deepEqual(
    workout.map((item) => item.group),
    request.groups,
  );
  const next = swapExercise(exercises, workout, 0, request.equipment, () => 0);
  assert.equal(next.group, 'chest');
  assert.ok(!workout.includes(next));
  assert.equal(swapExercise(workout, workout, 0, request.equipment), undefined);
});

test('dragging snaps to half kilos and never exceeds the allowed range', () => {
  assert.equal(dragWeight(10, 8), 10.5);
  assert.equal(dragWeight(10, -8), 9.5);
  assert.equal(dragWeight(10, -10000), 0.5);
  assert.equal(dragWeight(10, 10000), 300);
  const dumbbell = { equipment: 'dumbbell' };
  assert.equal(stepWeight(dumbbell, 10, -1), 9);
  assert.equal(stepWeight(dumbbell, 10, 1), 12.5);
});

test('bodyweight only stays equipment-free when generating and swapping', () => {
  const request = { groups: ['chest', 'legs'], equipment: ['bodyweight'], count: 4 };
  const { workout } = generatePlan(exercises, request, () => 0);
  assert.equal(workout.length, request.count);
  assert.ok(workout.every((exercise) => exercise.equipment === 'bodyweight'));
  const replacement = swapExercise(exercises, workout, 0, request.equipment, () => 0);
  assert.equal(replacement?.equipment, 'bodyweight');
});

test('deselecting bodyweight excludes it from plans and swaps even when choices run out', () => {
  const request = { groups: ['chest'], equipment: ['dumbbell'], count: 3 };
  const dumbbell = exercises.find((e) => e.group === 'chest' && e.equipment === 'dumbbell');
  const pool = [dumbbell, ...exercises.filter((e) => e.equipment === 'bodyweight')];
  const { workout, isShort } = generatePlan(pool, request, () => 0);
  assert.deepEqual(workout, [dumbbell]);
  assert.equal(isShort, true);
  assert.equal(swapExercise(pool, workout, 0, request.equipment), undefined);

  const mixed = generatePlan(pool, { ...request, equipment: ['dumbbell', 'bodyweight'] }, () => 0);
  assert.deepEqual(mixed.workout.map((e) => e.equipment), ['dumbbell', 'bodyweight', 'bodyweight']);
});
