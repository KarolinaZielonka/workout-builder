import { EXERCISES, type EquipmentClass, type GroupId } from '@/data/exercises';
import type { Translations } from '@/i18n/en';

const groupsByEquipment = new Map<EquipmentClass, Set<GroupId>>();
for (const { equipment, group } of EXERCISES) {
  const groups = groupsByEquipment.get(equipment) ?? new Set<GroupId>();
  groups.add(group);
  groupsByEquipment.set(equipment, groups);
}

export function equipmentIssue(t: Translations, groups: GroupId[], equipment: EquipmentClass[]) {
  if (!equipment.length) return t.build.selectEquipment;
  const missing = groups.filter(
    (group) => !equipment.some((id) => groupsByEquipment.get(id)?.has(group)),
  );
  if (missing.length) return t.build.unavailable(missing.map((id) => t.group[id]).join(', '));
}
