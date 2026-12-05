import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

type SavedWeights = Record<string, number>;

type WeightsContextValue = {
  saved: SavedWeights;
  save: (exerciseId: string, kg: number) => void;
};

const STORAGE_KEY = 'weights:v1';

const WeightsContext = createContext<WeightsContextValue | null>(null);

export function WeightsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedWeights>({});

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!cancelled && raw) setSaved((current) => ({ ...JSON.parse(raw), ...current }));
      })
      .catch((error) => console.warn('Could not load saved weights', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const save = (exerciseId: string, kg: number) => {
    const next = { ...saved, [exerciseId]: kg };
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
      console.warn('Could not save weight', error),
    );
  };

  return <WeightsContext value={{ saved, save }}>{children}</WeightsContext>;
}

export function useWeights(): WeightsContextValue {
  const value = use(WeightsContext);
  if (!value) throw new Error('useWeights must be used inside WeightsProvider');
  return value;
}
