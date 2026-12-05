import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { formatElapsed } from '@/components/elapsed-timer';
import { Colors, Radius } from '@/constants/theme';

const TICK_MS = 250;

type Props = {
  seconds: number;
  endsAt?: number;
  onClear: () => void;
};

export function RestPill({ seconds, endsAt, onClear }: Props) {
  if (endsAt === undefined) {
    return (
      <View style={styles.pill}>
        <Text style={styles.label}>Rest</Text>
        <Text style={styles.value}>{seconds} s</Text>
      </View>
    );
  }
  return <Countdown key={endsAt} seconds={seconds} endsAt={endsAt} onClear={onClear} />;
}

function Countdown({ seconds, endsAt, onClear }: Required<Props>) {
  const [now, setNow] = useState(() => Date.now());
  const remainingMs = Math.max(0, endsAt - now);
  const isOver = remainingMs === 0;
  const progress = useSharedValue(0);
  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  useEffect(() => {
    const totalMs = seconds * 1000;
    const leftMs = Math.max(0, endsAt - Date.now());
    progress.set(1 - leftMs / totalMs);
    progress.set(withTiming(1, { duration: leftMs, easing: Easing.linear }));
  }, [endsAt, seconds, progress]);

  useEffect(() => {
    if (isOver) return;
    const interval = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(interval);
  }, [isOver]);

  useEffect(() => {
    if (!isOver || Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [isOver]);

  const secondsLeft = Math.ceil(remainingMs / 1000);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isOver ? 'Rest is over. Dismiss.' : `Skip rest, ${secondsLeft} seconds left`}
      hitSlop={8}
      onPress={onClear}
      style={({ pressed }) => [styles.pill, isOver && styles.pillOver, pressed && styles.pressed]}>
      {!isOver && <Animated.View style={[styles.fill, fillStyle]} />}
      <Text style={[styles.label, styles.labelActive, isOver && styles.onAccent]}>
        {isOver ? 'Rest over' : 'Rest'}
      </Text>
      <Text style={[styles.value, isOver && styles.onAccent]}>
        {isOver ? 'Go' : formatElapsed(secondsLeft * 1000)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
    overflow: 'hidden',
  },
  pillOver: {
    backgroundColor: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: Colors.accentDim,
  },
  label: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.text,
  },
  onAccent: {
    color: Colors.onAccent,
  },
  value: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
