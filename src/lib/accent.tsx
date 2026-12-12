import { createContext, use, type ReactNode } from 'react';

import { type AccentId, Accents, DEFAULT_ACCENT, isAccentId } from '@/constants/theme';
import { usePreference } from '@/lib/use-storage';

type AccentContextValue = {
  id: AccentId;
  accent: string;
  accentDim: string;
  setAccent: (id: AccentId) => void;
};

const STORAGE_KEY = 'accent:v1';

const AccentContext = createContext<AccentContextValue | null>(null);

export function AccentProvider({ children }: { children: ReactNode }) {
  const [chosen, setAccent] = usePreference(STORAGE_KEY, isAccentId);
  const id = chosen ?? DEFAULT_ACCENT;

  return <AccentContext value={{ id, ...Accents[id], setAccent }}>{children}</AccentContext>;
}

export function useAccent(): AccentContextValue {
  const value = use(AccentContext);
  if (!value) throw new Error('useAccent must be used inside AccentProvider');
  return value;
}
