import { useState } from 'react';

import type { Exercise } from '@/data/exercises';
import { prescribe } from '@/lib/generator';
import { useReps } from '@/lib/reps';

type Rest = { exerciseId: string; setIndex: number; endsAt: number };
type Hold = {
  exerciseId: string;
  setIndex: number;
  seconds: number;
  phase: 'ready' | 'hold';
  total: number;
  endsAt: number;
};

const READY_SECONDS = 5;

export function useSession(workout: Exercise[], setsPerExercise: number) {
  const { saved } = useReps();
  const [startedAt, setStartedAt] = useState<number>();
  const [repsBySet, setRepsBySet] = useState<Record<string, (number | null)[]>>({});
  const [rest, setRest] = useState<Rest>();
  const [hold, setHold] = useState<Hold>();
  const [openId, setOpenId] = useState<string>();

  const allSets = Object.values(repsBySet).flat();
  const currentId = workout.find((exercise) => repsBySet[exercise.id]?.includes(null))?.id;
  const focus =
    startedAt === undefined
      ? undefined
      : workout.find((exercise) => exercise.id === (openId ?? currentId));

  const start = () => {
    setRepsBySet(
      Object.fromEntries(
        workout.map((exercise) => [exercise.id, Array(setsPerExercise).fill(null)]),
      ),
    );
    setStartedAt(Date.now());
  };

  const recordSet = (exerciseId: string, setIndex: number, reps: number | null) => {
    const next = {
      ...repsBySet,
      [exerciseId]: repsBySet[exerciseId].map((value, index) => (index === setIndex ? reps : value)),
    };
    setRepsBySet(next);
    return next;
  };

  const completeSet = (exercise: Exercise, setIndex: number, reps: number) => {
    const exerciseId = exercise.id;
    const next = recordSet(exerciseId, setIndex, reps);
    const isWorkoutDone = !Object.values(next).flat().includes(null);
    const { restSeconds } = prescribe(exercise);
    setOpenId(exerciseId);
    setRest(
      isWorkoutDone ? undefined : { exerciseId, setIndex, endsAt: Date.now() + restSeconds * 1000 },
    );
  };

  const toggleSet = (exercise: Exercise, setIndex: number) => {
    const exerciseId = exercise.id;
    setHold(undefined);
    if (repsBySet[exerciseId][setIndex] !== null) {
      recordSet(exerciseId, setIndex, null);
      if (rest?.exerciseId === exerciseId && rest.setIndex === setIndex) setRest(undefined);
      return;
    }
    completeSet(exercise, setIndex, saved[exerciseId] ?? prescribe(exercise).startingReps);
  };

  const startHold = (exercise: Exercise, setIndex: number) => {
    setRest(undefined);
    setOpenId(exercise.id);
    setHold({
      exerciseId: exercise.id,
      setIndex,
      seconds: saved[exercise.id] ?? prescribe(exercise).startingReps,
      phase: 'ready',
      total: READY_SECONDS,
      endsAt: Date.now() + READY_SECONDS * 1000,
    });
  };

  const endHold = (heldSeconds: number) => {
    const exercise = workout.find((item) => item.id === hold?.exerciseId);
    setHold(undefined);
    if (hold && exercise && heldSeconds > 0) completeSet(exercise, hold.setIndex, heldSeconds);
  };

  const advanceHold = () => {
    if (hold?.phase === 'ready') {
      setHold({
        ...hold,
        phase: 'hold',
        total: hold.seconds,
        endsAt: Date.now() + hold.seconds * 1000,
      });
    } else if (hold) {
      endHold(hold.seconds);
    }
  };

  const stopHold = () => {
    if (!hold) return;
    const left = Math.ceil((hold.endsAt - Date.now()) / 1000);
    endHold(hold.phase === 'hold' ? hold.seconds - left : 0);
  };

  const endRest = () => {
    if (!rest) return;
    setRest(undefined);
    if (openId === rest.exerciseId && !repsBySet[rest.exerciseId].includes(null)) {
      setOpenId(undefined);
    }
  };

  const stop = () =>
    startedAt === undefined ? undefined : { startedAt, finishedAt: Date.now() };

  return {
    startedAt,
    repsBySet,
    rest,
    hold,
    focus,
    totalSets: allSets.length,
    completedSets: allSets.filter((reps) => reps !== null).length,
    start,
    toggleSet,
    changeReps: (exerciseId: string, setIndex: number, reps: number) => {
      recordSet(exerciseId, setIndex, reps);
    },
    endRest,
    startHold,
    advanceHold,
    stopHold,
    stop,
    open: (exerciseId?: string) => {
      setHold(undefined);
      setOpenId(exerciseId);
    },
  };
}
