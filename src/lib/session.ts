import { useEffect, useEffectEvent, useState } from 'react';

import type { Exercise } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { type SessionSnapshot, useActiveSession } from '@/lib/active-session';
import { type Plan, prescribe, type WorkoutRequest } from '@/lib/generator';
import { useLanguage } from '@/lib/language';
import { prepareRestAlerts } from '@/lib/rest-alert';
import { useReps } from '@/lib/reps';
import { useRestAlert } from '@/lib/use-rest-alert';

type Rest = { exerciseId: string; setIndex: number; endsAt: number };
type Hold = {
  exerciseId: string;
  setIndex: number;
  seconds: number;
  phase: 'ready' | 'hold';
  total: number;
  endsAt: number;
};

type Progress = Pick<SessionSnapshot, 'startedAt' | 'repsBySet' | 'rest' | 'openId'>;

const READY_SECONDS = 5;

function restAlertBody(
  t: Translations,
  workout: Exercise[],
  repsBySet: Progress['repsBySet'],
  rest?: Rest,
) {
  const exercise = workout.find((item) => item.id === rest?.exerciseId);
  const nextSet = exercise ? repsBySet[exercise.id].indexOf(null) : -1;
  if (!exercise || nextSet === -1) return t.alert.nextExercise;
  return t.alert.nextSet(nextSet + 1, t.exerciseName(exercise));
}

export function useSession(plan: Plan, request: WorkoutRequest, resumed?: Progress) {
  const { workout, sets: setsPerExercise, isShort } = plan;
  const { t } = useLanguage();
  const { saved } = useReps();
  const { save: saveSnapshot, clear: clearSnapshot } = useActiveSession();
  const [startedAt, setStartedAt] = useState(resumed?.startedAt);
  const [repsBySet, setRepsBySet] = useState(resumed?.repsBySet ?? {});
  const [rest, setRest] = useState<Rest | undefined>(resumed?.rest);
  const [hold, setHold] = useState<Hold>();
  const [openId, setOpenId] = useState(resumed?.openId);

  const persist = useEffectEvent((progress: Progress) =>
    saveSnapshot({
      ...progress,
      request,
      exerciseIds: workout.map((exercise) => exercise.id),
      sets: setsPerExercise,
      isShort,
    }),
  );
  useEffect(() => {
    if (startedAt !== undefined) persist({ startedAt, repsBySet, rest, openId });
  }, [startedAt, repsBySet, rest, openId]);

  useRestAlert(rest?.endsAt, t.alert.title, restAlertBody(t, workout, repsBySet, rest));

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
    prepareRestAlerts(t.alert.channel).catch((error) => console.warn('Could not set up rest alerts', error));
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

  const stop = () => {
    if (startedAt === undefined) return undefined;
    setStartedAt(undefined);
    setRest(undefined);
    setHold(undefined);
    clearSnapshot();
    return { startedAt, finishedAt: Date.now() };
  };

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
