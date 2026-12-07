import { useState } from 'react';

import { EXERCISES, getExercise, isGroupId, isSelectableEquipment } from '@/data/exercises';
import { type SessionSnapshot, useActiveSession } from '@/lib/active-session';
import {
  DEFAULT_EXERCISES,
  generatePlan,
  MAX_EXERCISES,
  MIN_EXERCISES,
  type Plan,
  swapExercise,
  TIME_OPTIONS,
  type WorkoutRequest,
} from '@/lib/generator';

export type PlanParams = {
  groups?: string;
  equipment?: string;
  count?: string;
  minutes?: string;
  resume?: string;
};

type Undo = { id: number; previous: Plan; name: string };

function parseRequest(params: PlanParams): WorkoutRequest {
  const count = Number(params.count);
  const minutes = Number(params.minutes);
  return {
    groups: (params.groups ?? '').split(',').filter(isGroupId),
    equipment: (params.equipment ?? '').split(',').filter(isSelectableEquipment),
    count: Number.isInteger(count)
      ? Math.min(MAX_EXERCISES, Math.max(MIN_EXERCISES, count))
      : DEFAULT_EXERCISES,
    minutes: TIME_OPTIONS.includes(minutes) ? minutes : undefined,
  };
}

function restorePlan(resumed: SessionSnapshot): Plan {
  return {
    workout: resumed.exerciseIds.map(getExercise).filter((exercise) => exercise !== undefined),
    sets: resumed.sets,
    isShort: resumed.isShort,
  };
}

export function usePlan(params: PlanParams) {
  const { snapshot } = useActiveSession();
  const resumed = params.resume === '1' ? snapshot : undefined;
  const request = resumed?.request ?? parseRequest(params);
  const [plan, setPlan] = useState(() =>
    resumed ? restorePlan(resumed) : generatePlan(EXERCISES, request),
  );
  const [round, setRound] = useState(0);
  const [undo, setUndo] = useState<Undo>();

  const swap = (index: number) => {
    const replacement = swapExercise(EXERCISES, plan.workout, index, request.equipment);
    if (!replacement) return false;
    setUndo({ id: (undo?.id ?? 0) + 1, previous: plan, name: replacement.name });
    setPlan({
      ...plan,
      workout: plan.workout.map((exercise, position) =>
        position === index ? replacement : exercise,
      ),
    });
    return true;
  };

  const shuffle = () => {
    setPlan(generatePlan(EXERCISES, request));
    setRound(round + 1);
    setUndo(undefined);
  };

  const undoSwap = () => {
    if (undo) setPlan(undo.previous);
    setUndo(undefined);
  };

  return {
    request,
    resumed,
    plan,
    round,
    swap,
    shuffle,
    undoToast: undo && { id: undo.id, message: `Swapped for ${undo.name}` },
    undoSwap,
    dismissUndo: () => setUndo(undefined),
  };
}
