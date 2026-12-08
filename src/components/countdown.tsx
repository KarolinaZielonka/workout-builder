import { useEffect, useEffectEvent, useState } from 'react';
import { Platform, StyleSheet, Text, Vibration, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius } from '@/constants/theme';
import { useAccent } from '@/lib/accent';

const TICK_MS = 250;
// iOS buzzes for a fixed 0.4 s per entry and reads the numbers as gaps; Android alternates wait and buzz.
const TWO_BUZZES = Platform.OS === 'android' ? [0, 400, 250, 400] : [0, 700];

type Props = {
  seconds: number;
  endsAt: number;
  unit: string;
  buzzes: 1 | 2;
  onOver: () => void;
};

export function Countdown({ seconds, endsAt, unit, buzzes, onOver }: Props) {
  const { accent } = useAccent();
  const [now, setNow] = useState(() => Date.now());
  const progress = useSharedValue(0);
  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  const over = useEffectEvent(() => {
    Vibration.vibrate(buzzes === 2 ? TWO_BUZZES : undefined);
    onOver();
  });

  useEffect(() => {
    const leftMs = Math.max(0, endsAt - Date.now());
    progress.set(1 - leftMs / (seconds * 1000));
    progress.set(withTiming(1, { duration: leftMs, easing: Easing.linear }));
  }, [endsAt, seconds, progress]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      if (current < endsAt) {
        setNow(current);
        return;
      }
      clearInterval(interval);
      over();
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [endsAt]);

  const secondsLeft = Math.ceil(Math.max(0, endsAt - now) / 1000);

  return (
    <View
      style={styles.hero}
      accessibilityRole="timer"
      accessibilityLabel={`${secondsLeft} ${unit}`}>
      <View style={styles.numbers}>
        <Text style={[styles.big, { color: accent }]}>{secondsLeft}</Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: accent }, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: 'space-between',
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  big: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
