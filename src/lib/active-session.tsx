import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { WorkoutRequest } from '@/lib/generator';

export type SessionSnapshot = {
  request: WorkoutRequest;
  exerciseIds: string[];
  sets: number;
  isShort: boolean;
  startedAt: number;
  repsBySet: Record<string, (number | null)[]>;
  rest?: { exerciseId: string; setIndex: number; endsAt: number };
  openId?: string;
};

type ActiveSessionContextValue = {
  snapshot?: SessionSnapshot;
  save: (snapshot: SessionSnapshot) => void;
  clear: () => void;
};

const STORAGE_KEY = 'session:v1';
const ABANDONED_AFTER_MS = 12 * 60 * 60 * 1000;

const ActiveSessionContext = createContext<ActiveSessionContextValue | null>(null);

export function ActiveSessionProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<SessionSnapshot>();

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const stored: SessionSnapshot = JSON.parse(raw);
        if (Date.now() - stored.startedAt < ABANDONED_AFTER_MS) {
          setSnapshot((current) => current ?? stored);
        } else {
          AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
        }
      })
      .catch((error) => console.warn('Could not load the workout in progress', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const save = (next: SessionSnapshot) => {
    setSnapshot(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
      console.warn('Could not save the workout in progress', error),
    );
  };

  const clear = () => {
    setSnapshot(undefined);
    AsyncStorage.removeItem(STORAGE_KEY).catch((error) =>
      console.warn('Could not clear the workout in progress', error),
    );
  };

  return <ActiveSessionContext value={{ snapshot, save, clear }}>{children}</ActiveSessionContext>;
}

export function useActiveSession(): ActiveSessionContextValue {
  const value = use(ActiveSessionContext);
  if (!value) throw new Error('useActiveSession must be used inside ActiveSessionProvider');
  return value;
}
