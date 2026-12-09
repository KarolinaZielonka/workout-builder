import { createContext, use, useState, type ReactNode } from 'react';

type LaunchContextValue = {
  isRevealed: boolean;
  reveal: () => void;
};

const LaunchContext = createContext<LaunchContextValue | null>(null);

export function LaunchProvider({ children }: { children: ReactNode }) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <LaunchContext value={{ isRevealed, reveal: () => setIsRevealed(true) }}>
      {children}
    </LaunchContext>
  );
}

export function useLaunch(): LaunchContextValue {
  const value = use(LaunchContext);
  if (!value) throw new Error('useLaunch must be used inside LaunchProvider');
  return value;
}
