import assert from 'node:assert/strict';
import test from 'node:test';

import { tapEquipment } from '../src/lib/equipment-selection.ts';

const first = { id: 'kettlebell', at: 1000 };

test('quick double tap isolates equipment whether initially selected or not', () => {
  for (const initial of [['kettlebell', 'barbell', 'machine'], ['bodyweight'], ['kettlebell'], []]) {
    const single = tapEquipment(initial, null, first);
    assert.equal(single.selection.includes(first.id), !initial.includes(first.id));
    const double = tapEquipment(single.selection, single.lastTap, { ...first, at: 1250 });
    assert.deepEqual(double.selection, ['kettlebell']);
    assert.equal(double.lastTap, null);
  }
});

test('slow repeats and rapid taps on different equipment toggle independently', () => {
  const single = tapEquipment(['barbell'], null, first);
  assert.deepEqual(single.selection, ['barbell', 'kettlebell']);
  const slow = tapEquipment(single.selection, single.lastTap, { ...first, at: 1400 });
  assert.deepEqual(slow.selection, ['barbell']);
  const other = tapEquipment(single.selection, single.lastTap, { id: 'machine', at: 1100 });
  assert.deepEqual(other.selection, ['barbell', 'kettlebell', 'machine']);
});
