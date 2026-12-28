import assert from 'node:assert/strict';
import test from 'node:test';

import { dragWeight, parseWeight, stepWeight } from '../src/lib/weight-steps.ts';

test('weight entry accepts decimal commas and points and checks the entire value', () => {
  assert.equal(parseWeight(' 17,25 '), 17.25);
  assert.equal(parseWeight('17.25'), 17.25);
  assert.equal(parseWeight(',5'), 0.5);
  assert.equal(parseWeight('300'), 300);
  for (const invalid of ['', '0', '-1', '0.49', '300.01', '2.345', '1e2', '1,2.3', '2 kg']) {
    assert.equal(parseWeight(invalid), undefined, invalid);
  }
});

test('adjustments preserve typed fractions and minus never raises a light weight', () => {
  assert.equal(stepWeight(10, -1), 9);
  assert.equal(stepWeight(10, 1), 11);
  assert.equal(stepWeight(50, 1), 51);
  assert.equal(stepWeight(299.75, 1), 300);
  assert.equal(stepWeight(17.35, -1), 16.35);
  assert.equal(stepWeight(0.5, -1), 0.5);
  assert.equal(stepWeight(1, -1), 0.5);
  assert.equal(stepWeight(17.35, 1), 18.35);
  assert.equal(dragWeight(17.25, 8), 17.75);
});
