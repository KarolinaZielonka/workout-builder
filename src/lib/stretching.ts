import type { GroupId } from '@/data/exercises';
import type { Stretch } from '@/data/stretches';

export const HOLD_SECONDS = 30;
export const READY_SECONDS = 5;
export const MAX_STEPS = 8;

export type StretchStep = { stretch: Stretch; side?: 1 | 2 };

export type StretchState = {
  index: number;
  phase: 'ready' | 'hold';
  endsAt: number;
  pausedLeftMs?: number;
};

export type StretchAction = { type: 'tick' | 'skip' | 'pause' | 'resume'; now: number };

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildRoutine(
  stretches: Stretch[],
  groups: GroupId[],
  random: () => number,
  maxSteps = MAX_STEPS,
): StretchStep[] {
  const wanted = [...new Set(groups)];
  const used = new Set<string>();
  const steps: StretchStep[] = [];
  const covers = (group: GroupId) => steps.some((step) => step.stretch.groups.includes(group));
  const shortest = (group: GroupId) =>
    Math.min(
      ...stretches.filter((stretch) => stretch.groups.includes(group)).map((item) => item.sides),
    );
  let firstPass = true;
  let added = true;

  while (added) {
    added = false;
    for (const [position, group] of wanted.entries()) {
      if (firstPass && covers(group)) continue;
      const reserved = firstPass
        ? wanted
            .slice(position + 1)
            .filter((later) => !covers(later))
            .reduce((total, later) => total + shortest(later), 0)
        : 0;
      const options = stretches.filter(
        (stretch) =>
          stretch.groups.includes(group) &&
          !used.has(stretch.id) &&
          steps.length + stretch.sides + reserved <= maxSteps,
      );
      if (!options.length) continue;
      const stretch = options[Math.floor(random() * options.length)];
      used.add(stretch.id);
      if (stretch.sides === 2) steps.push({ stretch, side: 1 }, { stretch, side: 2 });
      else steps.push({ stretch });
      added = true;
    }
    firstPass = false;
  }

  return steps;
}

export function routineMinutes(steps: StretchStep[]): number {
  return Math.max(1, Math.round((steps.length * (HOLD_SECONDS + READY_SECONDS)) / 60));
}

export function startStretching(now: number): StretchState {
  return { index: 0, phase: 'ready', endsAt: now + READY_SECONDS * 1000 };
}

export function stretchReducer(state: StretchState, action: StretchAction): StretchState {
  const { now } = action;
  const next: StretchState = {
    index: state.index + 1,
    phase: 'ready',
    endsAt: now + READY_SECONDS * 1000,
  };
  switch (action.type) {
    case 'skip':
      return next;
    case 'pause':
      return state.pausedLeftMs === undefined
        ? { ...state, pausedLeftMs: Math.max(0, state.endsAt - now) }
        : state;
    case 'resume':
      return state.pausedLeftMs === undefined
        ? state
        : { index: state.index, phase: state.phase, endsAt: now + state.pausedLeftMs };
    case 'tick':
      if (state.pausedLeftMs !== undefined || now < state.endsAt) return state;
      return state.phase === 'ready'
        ? { index: state.index, phase: 'hold', endsAt: now + HOLD_SECONDS * 1000 }
        : next;
  }
}
