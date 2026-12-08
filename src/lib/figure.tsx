import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { Figure } from '@/components/body-map-layout';

type FigureContextValue = {
  figure: Figure;
  setFigure: (figure: Figure) => void;
};

const STORAGE_KEY = 'figure:v1';

const FigureContext = createContext<FigureContextValue | null>(null);

function isFigure(value: string | null): value is Figure {
  return value === 'female' || value === 'male';
}

export function FigureProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Figure>();

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!cancelled && isFigure(saved)) setChosen((current) => current ?? saved);
      })
      .catch((error) => console.warn('Could not load the saved figure', error));
    return () => {
      cancelled = true;
    };
  }, []);

  const setFigure = (next: Figure) => {
    setChosen(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) =>
      console.warn('Could not save the figure', error),
    );
  };

  return <FigureContext value={{ figure: chosen ?? 'female', setFigure }}>{children}</FigureContext>;
}

export function useFigure(): FigureContextValue {
  const value = use(FigureContext);
  if (!value) throw new Error('useFigure must be used inside FigureProvider');
  return value;
}
