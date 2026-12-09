import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const DURATION_MS = 450;

export function useCountUp(target: number, enabled = true): number {
  const skip = useReducedMotion() || !enabled;
  const [value, setValue] = useState(0);
  const shown = useRef(0);

  useEffect(() => {
    if (skip) {
      shown.current = target;
      return;
    }
    let frame: number;
    const from = shown.current;
    const startedAt = Date.now();
    const tick = () => {
      const progress = Math.min(1, (Date.now() - startedAt) / DURATION_MS);
      shown.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 3));
      setValue(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, skip]);

  return skip ? target : value;
}
