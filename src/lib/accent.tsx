import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { type AccentId, Accents, DEFAULT_ACCENT, isAccentId } from '@/constants/theme';

type AccentContextValue = {
  id: AccentId;
  accent: string;
  accentDim: string;
  setAccent: (id: AccentId) => void;
};

const STORAGE_KEY = 'accent:v1';

const AccentContext = createContext<AccentContextValue | null>(null);

export function AccentProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<AccentId>();
  const id = chosen ?? DEFAULT_ACCENT;

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!cancelled && isAccentId(saved)) setChosen((current) => current ?? saved);
      })
      .catch((error) => console.warn('Could not load the saved colour', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const setAccent = (next: AccentId) => {
    setChosen(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) =>
      console.warn('Could not save the colour', error),
    );
  };

  return <AccentContext value={{ id, ...Accents[id], setAccent }}>{children}</AccentContext>;
}

export function useAccent(): AccentContextValue {
  const value = use(AccentContext);
  if (!value) throw new Error('useAccent must be used inside AccentProvider');
  return value;
}
