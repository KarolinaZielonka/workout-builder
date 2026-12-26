import { EXERCISES, type EquipmentClass, type GroupId } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { isAvailable, type WorkoutLocation } from '@/lib/generator';

export function equipmentIssue(
  t: Translations,
  groups: GroupId[],
  equipment: EquipmentClass[],
  location: WorkoutLocation,
) {
  if (!equipment.length) return t.build.selectEquipment;
  const missing = groups.filter(
    (group) => !EXERCISES.some((item) => item.group === group && isAvailable(item, equipment, location)),
  );
  if (missing.length) return t.build.unavailable(missing.map((id) => t.group[id]).join(', '));
}
