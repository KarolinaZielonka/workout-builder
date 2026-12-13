import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import type { WorkoutRequest } from '@/lib/generator';
import { sessionReducer, type SessionAction } from '@/lib/session-reducer';
import { readSession } from '@/lib/storage';
import { useRestAlert } from '@/lib/use-rest-alert';

export type SessionSnapshot = {
  request: WorkoutRequest;
  exerciseIds: string[];
  sets: number;
  isShort: boolean;
  startedAt: number;
  pausedMs?: number;
  pausedAt?: number;
  hold?: {
    exerciseId: string;
    setIndex: number;
    seconds: number;
    phase: 'ready' | 'hold' | 'elapsed';
    total: number;
    endsAt: number;
  };
  targets?: Record<string, Record<number, { reps: number; kg?: number }>>;
  kgBySet?: Record<string, (number | null)[]>;
  repsBySet: Record<string, (number | null)[]>;
  rest?: { exerciseId: string; setIndex: number; endsAt: number };
  openId?: string;
};

type ActiveSessionContextValue = {
  loaded: boolean;
  snapshot?: SessionSnapshot;
  dispatch: Dispatch<SessionAction>;
  clear: () => void;
};

const STORAGE_KEY = 'session:v4';
const ABANDONED_AFTER_MS = 12 * 60 * 60 * 1000;

const ActiveSessionContext = createContext<ActiveSessionContextValue | null>(null);

type StoredSession = { snapshot?: SessionSnapshot; loaded: boolean; dirty: boolean };
type Hydrate = { type: 'hydrate'; snapshot?: SessionSnapshot };

function reduceSession(state: StoredSession, action: SessionAction | Hydrate): StoredSession {
  if (action.type === 'hydrate') {
    if (state.loaded) return state;
    return { snapshot: action.snapshot, loaded: true, dirty: false };
  }
  const snapshot = sessionReducer(state.snapshot, action);
  return snapshot === state.snapshot ? state : { snapshot, loaded: true, dirty: true };
}

export function ActiveSessionProvider({ children }: { children: ReactNode }) {
  const [{ loaded, snapshot, dirty }, dispatch] = useReducer(reduceSession, {
    loaded: false,
    dirty: false,
  });
  useRestAlert(snapshot);

  useEffect(() => {
    let cancelled = false;
    readSession(STORAGE_KEY)
      .then((stored) => {
        if (cancelled) return;
        if (stored && Date.now() - stored.startedAt >= ABANDONED_AFTER_MS) {
          dispatch({ type: 'hydrate' });
          return AsyncStorage.removeItem(STORAGE_KEY);
        }
        dispatch({ type: 'hydrate', snapshot: stored });
      })
      .catch((error) => {
        console.warn('Could not load the workout in progress', error);
        if (!cancelled) dispatch({ type: 'hydrate' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const write = snapshot
      ? AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
      : AsyncStorage.removeItem(STORAGE_KEY);
    write.catch((error) => console.warn('Could not update the workout in progress', error));
  }, [dirty, snapshot]);

  const clear = () => dispatch({ type: 'stop' });
  return (
    <ActiveSessionContext value={{ loaded, snapshot, dispatch, clear }}>
      {children}
    </ActiveSessionContext>
  );
}

export function useActiveSession(): ActiveSessionContextValue {
  const value = use(ActiveSessionContext);
  if (!value) throw new Error('useActiveSession must be used inside ActiveSessionProvider');
  return value;
}
