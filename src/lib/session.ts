import { useEffect, useEffectEvent, useState } from 'react';
import { Platform, Vibration } from 'react-native';

import type { Exercise } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { type SessionSnapshot, useActiveSession } from '@/lib/active-session';
import { type Plan, prescribe, type WorkoutRequest } from '@/lib/generator';
import { useLanguage } from '@/lib/language';
import { useReps } from '@/lib/reps';
import { prepareRestAlerts } from '@/lib/rest-alert';
import { useRestAlert } from '@/lib/use-rest-alert';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

type Rest = { exerciseId: string; setIndex: number; endsAt: number };
type Hold = NonNullable<SessionSnapshot['hold']>;
type Progress = Omit<SessionSnapshot, 'request' | 'exerciseIds' | 'sets' | 'isShort'>;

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
  const { saved: weights } = useWeights();
  const [kgBySet, setKgBySet] = useState(resumed?.kgBySet ?? {});
  const [pausedAt, setPausedAt] = useState(resumed?.pausedAt);
  const [pausedMs, setPausedMs] = useState(resumed?.pausedMs ?? 0);
  const [hold, setHold] = useState<Hold | undefined>(resumed?.hold);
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
    if (startedAt !== undefined)
      persist({ startedAt, repsBySet, rest, openId, kgBySet, pausedAt, pausedMs, hold });
  }, [startedAt, repsBySet, rest, openId, kgBySet, pausedAt, pausedMs, hold]);

  useRestAlert(
    pausedAt ? undefined : rest?.endsAt,
    t.alert.title,
    restAlertBody(t, workout, repsBySet, rest),
  );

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
    prepareRestAlerts(t.alert.channel).catch((error) =>
      console.warn('Could not set up rest alerts', error),
    );
  };

  const recordSet = (exerciseId: string, setIndex: number, reps: number | null, kg?: number) => {
    setKgBySet((current) => ({
      ...current,
      [exerciseId]: repsBySet[exerciseId].map((_, i) =>
        i === setIndex ? (kg ?? null) : (current[exerciseId]?.[i] ?? null),
      ),
    }));
    const next = {
      ...repsBySet,
      [exerciseId]: repsBySet[exerciseId].map((value, index) =>
        index === setIndex ? reps : value,
      ),
    };
    setRepsBySet(next);
    return next;
  };

  const completeSet = (exercise: Exercise, setIndex: number, reps: number) => {
    const exerciseId = exercise.id;
    const next = recordSet(
      exerciseId,
      setIndex,
      reps,
      weights[exerciseId] ?? startingWeight(exercise),
    );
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
    endHold(hold.phase === 'hold' ? hold.seconds - Math.max(0, left) : 0);
  };

  const endRest = () => {
    if (!rest) return;
    setRest(undefined);
    if (openId === rest.exerciseId && !repsBySet[rest.exerciseId].includes(null)) {
      setOpenId(undefined);
    }
  };

  const expire = useEffectEvent(() => {
    Vibration.vibrate(
      hold?.phase === 'ready'
        ? undefined
        : Platform.OS === 'android'
          ? [0, 400, 250, 400]
          : [0, 700],
    );
    if (hold) advanceHold();
    else endRest();
  });
  const endsAt = hold?.endsAt ?? rest?.endsAt;
  useEffect(() => {
    if (endsAt === undefined || pausedAt !== undefined) return;
    const timeout = setTimeout(() => expire(), Math.max(0, endsAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [endsAt, pausedAt]);

  const resume = () => {
    if (pausedAt === undefined) return;
    const delay = Math.max(0, Date.now() - pausedAt);
    setPausedMs(pausedMs + delay);
    if (rest) setRest({ ...rest, endsAt: rest.endsAt + delay });
    if (hold) setHold({ ...hold, endsAt: hold.endsAt + delay });
    setPausedAt(undefined);
  };

  const stop = () => {
    setStartedAt(undefined);
    setRest(undefined);
    setHold(undefined);
    clearSnapshot();
  };

  return {
    kgBySet,
    pausedMs,
    pausedAt,
    pause: () => setPausedAt(Date.now()),
    resume,
    startedAt,
    repsBySet,
    rest,
    hold,
    focus,
    totalSets: allSets.length,
    completedSets: allSets.filter((reps) => reps !== null).length,
    start,
    toggleSet,
    editSet: recordSet,
    endRest,
    startHold,
    stopHold,
    stop,
    open: (exerciseId?: string) => {
      if (!hold) setOpenId(exerciseId);
    },
  };
}
