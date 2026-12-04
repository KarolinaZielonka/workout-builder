import { createContext, use, useState, type ReactNode } from 'react';

import type { Figure } from '@/components/body-map-layout';

type FigureContextValue = {
  figure: Figure;
  setFigure: (figure: Figure) => void;
};

const FigureContext = createContext<FigureContextValue | null>(null);

export function FigureProvider({ children }: { children: ReactNode }) {
  const [figure, setFigure] = useState<Figure>('female');
  return <FigureContext value={{ figure, setFigure }}>{children}</FigureContext>;
}

export function useFigure(): FigureContextValue {
  const value = use(FigureContext);
  if (!value) throw new Error('useFigure must be used inside FigureProvider');
  return value;
}
