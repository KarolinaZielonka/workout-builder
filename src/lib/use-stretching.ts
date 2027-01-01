import * as Haptics from 'expo-haptics';
import { useEffect, useReducer } from 'react';
import { Platform } from 'react-native';

import { startStretching, stretchReducer } from '@/lib/stretching';

export function useStretching(total: number) {
  const [state, dispatch] = useReducer(stretchReducer, undefined, () =>
    startStretching(Date.now()),
  );
  const { index, phase, endsAt, pausedLeftMs } = state;
  const isFinished = index >= total;
  const isPaused = pausedLeftMs !== undefined;

  useEffect(() => {
    if (isFinished || isPaused) return;
    const timeout = setTimeout(
      () => dispatch({ type: 'tick', now: Date.now() }),
      Math.max(0, endsAt - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [endsAt, isFinished, isPaused]);

  useEffect(() => {
    if (Platform.OS === 'web' || (index === 0 && phase === 'ready')) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [index, phase]);

  return {
    ...state,
    isFinished,
    isPaused,
    skip: () => dispatch({ type: 'skip', now: Date.now() }),
    pause: () => dispatch({ type: 'pause', now: Date.now() }),
    resume: () => dispatch({ type: 'resume', now: Date.now() }),
  };
}
