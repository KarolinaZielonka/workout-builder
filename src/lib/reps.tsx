import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

type SavedReps = Record<string, number>;

type RepsContextValue = {
  saved: SavedReps;
  save: (exerciseId: string, reps: number) => void;
};

const STORAGE_KEY = 'reps:v1';

const RepsContext = createContext<RepsContextValue | null>(null);

export function RepsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedReps>({});

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!cancelled && raw) setSaved((current) => ({ ...JSON.parse(raw), ...current }));
      })
      .catch((error) => console.warn('Could not load saved reps', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const save = (exerciseId: string, reps: number) => {
    const next = { ...saved, [exerciseId]: reps };
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
      console.warn('Could not save reps', error),
    );
  };

  return <RepsContext value={{ saved, save }}>{children}</RepsContext>;
}

export function useReps(): RepsContextValue {
  const value = use(RepsContext);
  if (!value) throw new Error('useReps must be used inside RepsProvider');
  return value;
}
