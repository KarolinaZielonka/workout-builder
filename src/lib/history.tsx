import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { GroupId } from '@/data/exercises';

export type SavedExercise = {
  id: string;
  name: string;
  kg?: number;
  setsDone: number;
  setsPlanned: number;
};

export type SavedWorkout = {
  id: string;
  startedAt: number;
  finishedAt: number;
  groups: GroupId[];
  effort?: number;
  exercises: SavedExercise[];
};

type HistoryContextValue = {
  workouts: SavedWorkout[];
  add: (workout: SavedWorkout) => void;
  setEffort: (id: string, effort: number) => void;
  remove: (id: string) => void;
};

const STORAGE_KEY = 'history:v1';

const HistoryContext = createContext<HistoryContextValue | null>(null);

function persist(workouts: SavedWorkout[]) {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(workouts)).catch((error) =>
    console.warn('Could not save workout history', error),
  );
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const stored: SavedWorkout[] = JSON.parse(raw);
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

  const add = (workout: SavedWorkout) => {
    const next = [workout, ...workouts];
    setWorkouts(next);
    persist(next);
  };

  const setEffort = (id: string, effort: number) => {
    const next = workouts.map((workout) => (workout.id === id ? { ...workout, effort } : workout));
    setWorkouts(next);
    persist(next);
  };

  const remove = (id: string) => {
    const next = workouts.filter((workout) => workout.id !== id);
    setWorkouts(next);
    persist(next);
  };

  return (
    <HistoryContext value={{ workouts, add, setEffort, remove }}>{children}</HistoryContext>
  );
}

export function useHistory(): HistoryContextValue {
  const value = use(HistoryContext);
  if (!value) throw new Error('useHistory must be used inside HistoryProvider');
  return value;
}

export function durationMinutes(workout: SavedWorkout): number {
  return Math.max(1, Math.round((workout.finishedAt - workout.startedAt) / 60000));
}

export function formatDay(timestamp: number, now: number): string {
  const startOfDay = (value: number) => new Date(value).setHours(0, 0, 0, 0);
  const daysAgo = Math.round((startOfDay(now) - startOfDay(timestamp)) / 86400000);
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return new Date(timestamp).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
