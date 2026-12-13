import { getExercise, isGroupId, isSelectableEquipment } from '@/data/exercises';
import type { SessionSnapshot } from '@/lib/active-session';
import type { SavedWorkout } from '@/lib/history';

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function groups(value: unknown) {
  return Array.isArray(value) && value.length > 0 && value.every(isGroupId);
}

export function isWorkout(value: unknown): value is SavedWorkout {
  if (
    !object(value) ||
    typeof value.id !== 'string' ||
    !value.id ||
    !count(value.startedAt) ||
    !count(value.finishedAt) ||
    value.finishedAt > 8.64e15 ||
    !groups(value.groups) ||
    (value.pausedMs !== undefined && !count(value.pausedMs)) ||
    (value.effort !== undefined && (!count(value.effort) || value.effort < 1 || value.effort > 5))
  )
    return false;

  // Historical exercises may have disappeared from the current catalogue.
  return (
    Array.isArray(value.exercises) &&
    value.exercises.every(
      (row: unknown) =>
        object(row) &&
        typeof row.id === 'string' &&
        typeof row.name === 'string' &&
        count(row.setsDone) &&
        count(row.setsPlanned) &&
        row.setsDone <= row.setsPlanned &&
        (row.kg === undefined || positive(row.kg)) &&
        (row.reps === undefined ||
          (Array.isArray(row.reps) &&
            row.reps.length === row.setsDone &&
            row.reps.every(positive))) &&
        (row.weights === undefined ||
          (Array.isArray(row.weights) &&
            row.weights.length === row.setsDone &&
            row.weights.every(positive))),
    )
  );
}

function validTimer(timer: unknown, sets: number, ids: Set<string>) {
  return (
    object(timer) &&
    typeof timer.exerciseId === 'string' &&
    ids.has(timer.exerciseId) &&
    count(timer.setIndex) &&
    timer.setIndex < sets &&
    count(timer.endsAt)
  );
}

function validSets(values: unknown, sets: number) {
  return (
    Array.isArray(values) &&
    values.length === sets &&
    values.every((value) => value === null || positive(value))
  );
}

function validTargets(targets: unknown, sets: number, ids: Set<string>) {
  if (!object(targets)) return false;
  return Object.entries(targets).every(
    ([id, entries]) =>
      ids.has(id) &&
      object(entries) &&
      Object.entries(entries).every(
        ([key, target]) =>
          count(Number(key)) &&
          Number(key) < sets &&
          object(target) &&
          positive(target.reps) &&
          (target.kg === undefined || positive(target.kg)),
      ),
  );
}

export function isSnapshot(value: unknown): value is SessionSnapshot {
  if (
    !object(value) ||
    !count(value.startedAt) ||
    !count(value.sets) ||
    !value.sets ||
    typeof value.isShort !== 'boolean' ||
    !Array.isArray(value.exerciseIds) ||
    !value.exerciseIds.length ||
    !object(value.repsBySet)
  )
    return false;
  const { request, exerciseIds, sets, repsBySet, kgBySet, rest, hold, openId } = value;
  if (
    !object(request) ||
    !groups(request.groups) ||
    !Array.isArray(request.equipment) ||
    // Workouts started before cables left the picker can still be resumed.
    !request.equipment.every((id) => id === 'cable' || isSelectableEquipment(id)) ||
    !count(request.count) ||
    (request.minutes !== undefined && !positive(request.minutes))
  )
    return false;

  const ids = new Set<string>(exerciseIds);
  if (
    ids.size !== exerciseIds.length ||
    Object.keys(repsBySet).length !== ids.size ||
    (openId !== undefined && (typeof openId !== 'string' || !ids.has(openId)))
  )
    return false;
  for (const id of ids) {
    if (!getExercise(id) || !validSets(repsBySet[id], sets)) return false;
    if (
      kgBySet !== undefined &&
      (!object(kgBySet) || (kgBySet[id] !== undefined && !validSets(kgBySet[id], sets)))
    )
      return false;
  }

  if (value.targets !== undefined && !validTargets(value.targets, sets, ids)) return false;
  if (value.pausedAt !== undefined && !count(value.pausedAt)) return false;
  if (value.pausedMs !== undefined && !count(value.pausedMs)) return false;
  if (rest !== undefined && !validTimer(rest, sets, ids)) return false;
  return (
    hold === undefined ||
    (rest === undefined &&
      object(hold) &&
      validTimer(hold, sets, ids) &&
      hold.exerciseId === openId &&
      positive(hold.seconds) &&
      positive(hold.total) &&
      (hold.phase === 'ready' || hold.phase === 'hold' || hold.phase === 'elapsed'))
  );
}

export function readDefaults(raw: string | null) {
  if (raw === null) return {};
  const data: unknown = JSON.parse(raw);
  if (!object(data)) throw new Error('Invalid exercise defaults');
  return Object.fromEntries(
    Object.entries(data).filter((entry): entry is [string, number] => positive(entry[1])),
  );
}
