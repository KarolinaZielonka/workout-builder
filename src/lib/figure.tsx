import { createContext, use, type ReactNode } from 'react';

import type { Figure } from '@/components/body-map-layout';
import { usePreference } from '@/lib/use-storage';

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
  const [chosen, setFigure] = usePreference(STORAGE_KEY, isFigure);

  return (
    <FigureContext value={{ figure: chosen ?? 'female', setFigure }}>{children}</FigureContext>
  );
}

export function useFigure(): FigureContextValue {
  const value = use(FigureContext);
  if (!value) throw new Error('useFigure must be used inside FigureProvider');
  return value;
}
