import type { SessionSnapshot } from '@/lib/active-session';

type Target = { exerciseId: string; setIndex: number };
type Result = Target & { reps: number; kg?: number };
export type SessionAction =
  | { type: 'start'; snapshot: SessionSnapshot }
  | { type: 'stop'; startedAt?: number }
  | { type: 'open'; exerciseId?: string }
  | ({ type: 'complete'; restEndsAt: number } & Result)
  | ({ type: 'edit' | 'plan' } & Result)
  | ({ type: 'remove' } & Target)
  | ({ type: 'prepare'; seconds: number; now: number } & Target)
  | { type: 'beginHold'; now: number }
  | { type: 'cancelHold' | 'elapsed' }
  | { type: 'endRest' }
  | { type: 'pause' | 'resume'; now: number };

// Only explicit weights belong in targets. Resolve the rest when reading so
// later changes to set 1 also reach sets with a reps-only plan.
export function resolveTarget(
  state: SessionSnapshot | undefined,
  id: string,
  index: number,
  defaults: { reps: number; kg?: number },
) {
  const plans = state?.targets?.[id];
  const firstKg = state?.kgBySet?.[id]?.[0] ?? plans?.[0]?.kg;
  return {
    reps: plans?.[index]?.reps ?? defaults.reps,
    kg: state?.kgBySet?.[id]?.[index] ?? plans?.[index]?.kg ?? firstKg ?? defaults.kg,
  };
}

function record(state: SessionSnapshot, target: Target, reps: number | null, kg?: number) {
  const { exerciseId, setIndex } = target;
  const sets = state.repsBySet[exerciseId];
  const weights = state.kgBySet?.[exerciseId];
  return {
    ...state,
    repsBySet: {
      ...state.repsBySet,
      [exerciseId]: sets.map((value, i) => (i === setIndex ? reps : value)),
    },
    kgBySet: {
      ...state.kgBySet,
      [exerciseId]: sets.map((_, i) => (i === setIndex ? (kg ?? null) : (weights?.[i] ?? null))),
    },
  };
}

export function sessionReducer(
  state: SessionSnapshot | undefined,
  action: SessionAction,
): SessionSnapshot | undefined {
  if (action.type === 'start') return action.snapshot;
  if (!state) return undefined;
  if (action.type === 'stop')
    return action.startedAt === undefined || action.startedAt === state.startedAt
      ? undefined
      : state;
  const { rest, hold, pausedAt, openId, repsBySet } = state;

  if (pausedAt !== undefined) {
    if (action.type !== 'resume') return state;
    const delay = Math.max(0, action.now - pausedAt);
    return {
      ...state,
      pausedAt: undefined,
      pausedMs: (state.pausedMs ?? 0) + delay,
      rest: rest && { ...rest, endsAt: rest.endsAt + delay },
      hold: hold && { ...hold, endsAt: hold.endsAt + delay },
    };
  }

  switch (action.type) {
    case 'resume':
      return state;
    case 'pause':
      return { ...state, pausedAt: action.now };
    case 'open':
      return hold ? state : { ...state, openId: action.exerciseId };
    case 'prepare': {
      const { exerciseId, setIndex, seconds, now } = action;
      if (hold || repsBySet[exerciseId][setIndex] !== null) return state;
      const readySeconds = 5;
      return {
        ...state,
        rest: undefined,
        openId: exerciseId,
        hold: {
          exerciseId,
          setIndex,
          seconds,
          phase: 'ready',
          total: readySeconds,
          endsAt: now + readySeconds * 1000,
        },
      };
    }
    case 'beginHold':
      if (hold?.phase !== 'ready') return state;
      return {
        ...state,
        hold: {
          ...hold,
          phase: 'hold',
          total: hold.seconds,
          endsAt: action.now + hold.seconds * 1000,
        },
      };
    case 'elapsed':
      return hold?.phase === 'hold' ? { ...state, hold: { ...hold, phase: 'elapsed' } } : state;
    case 'cancelHold':
      return { ...state, hold: undefined };
    case 'complete': {
      const { exerciseId, setIndex, reps, kg, restEndsAt } = action;
      if (repsBySet[exerciseId][setIndex] !== null) return state;
      const next = record(state, action, reps, kg);
      const remaining = state.exerciseIds.some((id) => next.repsBySet[id].includes(null));
      return {
        ...next,
        hold: undefined,
        openId: exerciseId,
        rest: remaining ? { exerciseId, setIndex, endsAt: restEndsAt } : undefined,
      };
    }
    case 'plan': {
      const { exerciseId, setIndex, reps, kg } = action;
      if (repsBySet[exerciseId][setIndex] !== null || hold) return state;
      return {
        ...state,
        targets: {
          ...state.targets,
          [exerciseId]: {
            ...state.targets?.[exerciseId],
            [setIndex]: { reps, kg: kg ?? state.targets?.[exerciseId]?.[setIndex]?.kg },
          },
        },
      };
    }
    case 'edit':
      if (repsBySet[action.exerciseId][action.setIndex] == null) return state;
      return record(state, action, action.reps, action.kg);
    case 'remove': {
      const resting = rest?.exerciseId === action.exerciseId && rest.setIndex === action.setIndex;
      return { ...record(state, action, null), rest: resting ? undefined : rest };
    }
    case 'endRest':
      if (!rest) return state;
      return {
        ...state,
        rest: undefined,
        openId:
          openId === rest.exerciseId && !repsBySet[openId].includes(null) ? undefined : openId,
      };
  }
}
