import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { readDefaults } from '@/lib/validation';

export function usePreference<T extends string>(
  key: string,
  valid: (raw: string | null) => raw is T,
) {
  const [chosen, setChosen] = useState<T>();
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!cancelled && valid(raw)) setChosen((current) => current ?? raw);
      })
      .catch((error) => console.warn('Could not read preference', key, error));
    return () => {
      cancelled = true;
    };
  }, [key, valid]);
  const save = (next: T) => {
    setChosen(next);
    AsyncStorage.setItem(key, next).catch((error) =>
      console.warn('Could not save preference', key, error),
    );
  };
  return [chosen, save] as const;
}

type Defaults = Record<string, number>;

export function useExerciseDefaults(key: string) {
  const [state, setState] = useState<{ saved: Defaults; loaded: boolean; dirty: boolean }>({
    saved: {},
    loaded: false,
    dirty: false,
  });
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then(readDefaults)
      .then((stored) => {
        if (!cancelled)
          setState((current) => ({
            ...current,
            loaded: true,
            saved: { ...stored, ...current.saved },
          }));
      })
      .catch((error) => console.warn('Could not read exercise defaults', key, error));
    return () => {
      cancelled = true;
    };
  }, [key]);

  // Merge any early changes before the first write, and never write on hydration alone.
  useEffect(() => {
    if (!state.loaded || !state.dirty) return;
    AsyncStorage.setItem(key, JSON.stringify(state.saved)).catch((error) =>
      console.warn('Could not save exercise defaults', key, error),
    );
  }, [key, state]);

  const save = (id: string, value: number) => {
    setState((current) =>
      current.saved[id] === value
        ? current
        : {
            ...current,
            dirty: true,
            saved: { ...current.saved, [id]: value },
          },
    );
  };
  return { saved: state.saved, save };
}
