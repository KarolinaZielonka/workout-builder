import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { GroupId } from '@/data/exercises';
import { createHistoryStore } from '@/lib/history-store';
import { isWorkout } from '@/lib/validation';

export type SavedExercise = {
  id: string;
  name: string;
  kg?: number;
  weights?: number[];
  setsDone: number;
  reps?: number[];
  setsPlanned: number;
};

export type SavedWorkout = {
  id: string;
  startedAt: number;
  pausedMs?: number;
  finishedAt: number;
  groups: GroupId[];
  effort?: number;
  exercises: SavedExercise[];
};

type HistoryContextValue = {
  workouts: SavedWorkout[];
  add: (workout: SavedWorkout) => Promise<void>;
  setEffort: (id: string, effort: number) => void;
  restore: (workout: SavedWorkout) => Promise<boolean>;
  failed: boolean;
  remove: (id: string) => Promise<boolean>;
};

const HistoryContext = createContext<HistoryContextValue | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createHistoryStore(AsyncStorage, isWorkout));
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    store
      .load()
      .then((rows) => {
        if (!cancelled) setWorkouts(rows);
      })
      .catch((error) => {
        console.warn('Could not load workout history', error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [store]);

  const update = async (operation: Promise<SavedWorkout[]>) => {
    setWorkouts(await operation);
    setFailed(false);
  };
  const edit = async (operation: Promise<SavedWorkout[]>) => {
    try {
      await update(operation);
      return true;
    } catch (error) {
      console.warn('Could not update workout history', error);
      setFailed(true);
      return false;
    }
  };

  const add = (workout: SavedWorkout) => update(store.save(workout));
  const setEffort = (id: string, effort: number) => edit(store.rate(id, effort));
  const restore = (workout: SavedWorkout) => edit(store.save(workout));
  const remove = (id: string) => edit(store.remove(id));

  return (
    <HistoryContext value={{ workouts, failed, add, setEffort, remove, restore }}>
      {children}
    </HistoryContext>
  );
}

export function useHistory(): HistoryContextValue {
  const value = use(HistoryContext);
  if (!value) throw new Error('useHistory must be used inside HistoryProvider');
  return value;
}
