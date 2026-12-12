import { createContext, use, type ReactNode } from 'react';

import { useExerciseDefaults } from '@/lib/use-storage';

type RepsContextValue = {
  saved: Record<string, number>;
  save: (exerciseId: string, reps: number) => void;
};

const STORAGE_KEY = 'reps:v1';

const RepsContext = createContext<RepsContextValue | null>(null);

export function RepsProvider({ children }: { children: ReactNode }) {
  const defaults = useExerciseDefaults(STORAGE_KEY);
  return <RepsContext value={defaults}>{children}</RepsContext>;
}

export function useReps(): RepsContextValue {
  const value = use(RepsContext);
  if (!value) throw new Error('useReps must be used inside RepsProvider');
  return value;
}
