import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';

function secondsRemaining(endsAt: number) {
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

type Props = {
  seconds: number;
  endsAt: number;
  unit: string;
};

export function Countdown({ seconds, endsAt, unit }: Props) {
  const { accent } = useAccent();
  const [secondsLeft, setSecondsLeft] = useState(() => secondsRemaining(endsAt));
  const progress = useSharedValue(0);
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));

  useEffect(() => {
    const leftMs = Math.max(0, endsAt - Date.now());
    progress.set(1 - leftMs / (seconds * 1000));
    progress.set(withTiming(1, { duration: leftMs, easing: Easing.linear }));
  }, [endsAt, seconds, progress]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const left = secondsRemaining(endsAt);
      setSecondsLeft(left);
      if (left > 0)
        timeout = setTimeout(tick, Math.max(1, endsAt - Date.now() - (left - 1) * 1000));
    };
    tick();
    return () => clearTimeout(timeout);
  }, [endsAt]);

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
    gap: Spacing.sm,
    justifyContent: 'space-between',
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    flexWrap: 'wrap',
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
    transformOrigin: 'left',
    height: '100%',
    borderRadius: Radius.pill,
  },
});
