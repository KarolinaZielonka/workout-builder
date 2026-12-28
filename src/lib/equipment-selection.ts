import type { EquipmentClass } from '@/data/exercises';

const DOUBLE_TAP_MS = 300;

export type EquipmentTap = { id: EquipmentClass; at: number };

export function tapEquipment(
  selected: EquipmentClass[],
  previous: EquipmentTap | null,
  tap: EquipmentTap,
) {
  const { id, at } = tap;
  if (previous?.id === id && at >= previous.at && at - previous.at <= DOUBLE_TAP_MS) {
    return { selection: [id], lastTap: null };
  }
  const selection = selected.includes(id)
    ? selected.filter((item) => item !== id)
    : [...selected, id];
  return { selection, lastTap: tap };
}
