import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { GroupId } from '@/data/exercises';
import { readWorkoutData } from '@/lib/storage';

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
  restore: (workout: SavedWorkout) => void;
  remove: (id: string) => void;
};

const STORAGE_KEY = 'history:v2';

const HistoryContext = createContext<HistoryContextValue | null>(null);

function persist(workouts: SavedWorkout[]) {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(workouts)).catch((error) =>
    console.warn('Could not save workout history', error),
  );
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);

  useEffect(() => {
    let cancelled = false;
    readWorkoutData(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (!raw) {
          setLoaded(true);
          return;
        }
        const stored: SavedWorkout[] = JSON.parse(raw);
        setLoaded(true);
        setWorkouts((current) => [
          ...current,
          ...stored.filter((workout) => !current.some((item) => item.id === workout.id)),
        ]);
      })
      .catch((error) => console.warn('Could not load workout history', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const add = async (workout: SavedWorkout) => {
    if (!loaded) throw new Error('History unavailable');
    const next = [workout, ...workouts.filter((item) => item.id !== workout.id)].sort(
      (a, b) => b.finishedAt - a.finishedAt,
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setWorkouts(next);
  };

  const setEffort = (id: string, effort: number) => {
    const next = workouts.map((workout) => (workout.id === id ? { ...workout, effort } : workout));
    setWorkouts(next);
    persist(next);
  };

  const restore = (item: SavedWorkout) => {
    const next = [...workouts.filter((row) => row.id !== item.id), item].sort(
      (a, b) => b.finishedAt - a.finishedAt,
    );
    setWorkouts(next);
    persist(next);
  };

  const remove = (id: string) => {
    const next = workouts.filter((workout) => workout.id !== id);
    setWorkouts(next);
    persist(next);
  };

  return (
    <HistoryContext value={{ workouts, add, setEffort, remove, restore }}>
      {children}
    </HistoryContext>
  );
}

export function useHistory(): HistoryContextValue {
  const value = use(HistoryContext);
  if (!value) throw new Error('useHistory must be used inside HistoryProvider');
  return value;
}
