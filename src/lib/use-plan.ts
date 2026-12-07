import { useState } from 'react';

import { EXERCISES } from '@/data/exercises';
import { generatePlan, type Plan, swapExercise, type WorkoutRequest } from '@/lib/generator';

type Undo = { id: number; previous: Plan; name: string };

export function usePlan(request: WorkoutRequest) {
  const [plan, setPlan] = useState(() => generatePlan(EXERCISES, request));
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
    plan,
    round,
    swap,
    shuffle,
    undoToast: undo && { id: undo.id, message: `Swapped for ${undo.name}` },
    undoSwap,
    dismissUndo: () => setUndo(undefined),
  };
}
