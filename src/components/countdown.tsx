import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { formatElapsed } from '@/lib/format';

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
  const compact = useWindowDimensions().height < 740;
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
      accessibilityLabel={`${unit} ${formatElapsed(secondsLeft * 1000)}`}>
      <View style={styles.numbers}>
        <Text style={[styles.big, compact && styles.small, { color: accent }]}>
          {formatElapsed(secondsLeft * 1000)}
        </Text>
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
    justifyContent: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  big: {
    fontSize: 56,
    lineHeight: 66,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  small: { fontSize: 44, lineHeight: 52 },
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
