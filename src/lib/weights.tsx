import { createContext, use, type ReactNode } from 'react';

import { useExerciseDefaults } from '@/lib/use-storage';

type WeightsContextValue = {
  saved: Record<string, number>;
  save: (exerciseId: string, kg: number) => void;
};

const STORAGE_KEY = 'weights:v1';

const WeightsContext = createContext<WeightsContextValue | null>(null);

export function WeightsProvider({ children }: { children: ReactNode }) {
  const defaults = useExerciseDefaults(STORAGE_KEY);
  return <WeightsContext value={defaults}>{children}</WeightsContext>;
}

export function useWeights(): WeightsContextValue {
  const value = use(WeightsContext);
  if (!value) throw new Error('useWeights must be used inside WeightsProvider');
  return value;
}
