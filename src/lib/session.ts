import { useEffect, useEffectEvent, useState } from 'react';
import { Platform, Vibration } from 'react-native';

import type { Exercise } from '@/data/exercises';
import { type SessionSnapshot, useActiveSession } from '@/lib/active-session';
import { type Plan, prescribe, type WorkoutRequest } from '@/lib/generator';
import { useLanguage } from '@/lib/language';
import { useReps } from '@/lib/reps';
import { prepareRestAlerts } from '@/lib/rest-alert';
import { resolveTarget } from '@/lib/session-reducer';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

export function useSession(plan: Plan, request: WorkoutRequest, resumed?: SessionSnapshot) {
  const { workout, sets, isShort } = plan;
  const { t } = useLanguage();
  const { saved } = useReps();
  const { saved: weights } = useWeights();
  const { snapshot, dispatch } = useActiveSession();
  // A new plan can be previewed while another workout is still resumable.
  const [sessionId, setSessionId] = useState(resumed?.startedAt);
  const state = snapshot?.startedAt === sessionId ? snapshot : undefined;
  const {
    startedAt,
    rest,
    hold,
    pausedAt,
    pausedMs = 0,
    openId,
    repsBySet = {},
    kgBySet = {},
  } = state ?? {};

  const start = () => {
    const startedAt = Date.now();
    setSessionId(startedAt);
    const exerciseIds = workout.map((item) => item.id);
    dispatch({
      type: 'start',
      snapshot: {
        request,
        exerciseIds,
        sets,
        isShort,
        targets: {},
        startedAt,
        repsBySet: Object.fromEntries(exerciseIds.map((id) => [id, Array(sets).fill(null)])),
      },
    });
    prepareRestAlerts(t).catch((error) => console.warn('Could not set up rest alerts', error));
  };

  const targetFor = (exercise: Exercise, index: number) =>
    resolveTarget(state, exercise.id, index, {
      reps: saved[exercise.id] ?? prescribe(exercise).startingReps,
      kg: weights[exercise.id] ?? startingWeight(exercise),
    });

  const completeSet = (exercise: Exercise, setIndex: number) => {
    const target = targetFor(exercise, setIndex);
    const remaining = hold ? Math.max(0, Math.ceil((hold.endsAt - Date.now()) / 1000)) : 0;
    const reps = hold ? hold.seconds - remaining : target.reps;
    if (reps <= 0 || hold?.phase === 'ready' || rest) return;
    dispatch({
      type: 'complete',
      exerciseId: exercise.id,
      setIndex,
      reps,
      kg: target.kg,
      restEndsAt: Date.now() + prescribe(exercise).restSeconds * 1000,
    });
  };

  const endsAt = hold?.phase === 'elapsed' ? undefined : (hold?.endsAt ?? rest?.endsAt);
  const expire = useEffectEvent((deadline: number) => {
    if (deadline !== endsAt || pausedAt !== undefined) return;
    Vibration.vibrate(
      hold?.phase === 'ready'
        ? undefined
        : Platform.OS === 'android'
          ? [0, 400, 250, 400]
          : [0, 700],
    );
    if (hold?.phase === 'ready') dispatch({ type: 'beginHold', now: Date.now() });
    else if (hold) dispatch({ type: 'elapsed' });
    else dispatch({ type: 'endRest' });
  });
  useEffect(() => {
    if (endsAt === undefined || pausedAt !== undefined) return;
    const timeout = setTimeout(() => expire(endsAt), Math.max(0, endsAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [endsAt, pausedAt]);

  const focus =
    state &&
    (workout.find((item) => (openId ? item.id === openId : repsBySet[item.id].includes(null))) ??
      workout.at(-1));
  const planned = state ? workout.length * sets : 0;
  const completedSets = workout.reduce(
    (count, item) => count + (repsBySet[item.id]?.filter((value) => value !== null).length ?? 0),
    0,
  );

  return {
    startedAt,
    repsBySet,
    kgBySet,
    pausedAt,
    pausedMs,
    rest,
    hold,
    focus,
    completedSets,
    totalSets: planned,
    start,
    targetFor,
    completeSet,
    cancelHold: () => dispatch({ type: 'cancelHold' }),
    planSet: (exerciseId: string, setIndex: number, reps: number, kg?: number) =>
      dispatch({ type: 'plan', exerciseId, setIndex, reps, kg }),
    pause: () => dispatch({ type: 'pause', now: Date.now() }),
    resume: () => dispatch({ type: 'resume', now: Date.now() }),
    open: (exerciseId?: string) => dispatch({ type: 'open', exerciseId }),
    endRest: () => dispatch({ type: 'endRest' }),
    editSet: (exerciseId: string, setIndex: number, reps: number, kg?: number) =>
      dispatch({ type: 'edit', exerciseId, setIndex, reps, kg }),
    removeSet: (exerciseId: string, setIndex: number) =>
      dispatch({ type: 'remove', exerciseId, setIndex }),
    startHold: (exercise: Exercise, setIndex: number) =>
      dispatch({
        type: 'prepare',
        exerciseId: exercise.id,
        setIndex,
        seconds: targetFor(exercise, setIndex).reps,
        now: Date.now(),
      }),
    stop: () => dispatch({ type: 'stop', startedAt }),
  };
}
