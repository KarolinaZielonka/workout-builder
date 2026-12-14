import { useEffect, useEffectEvent, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { BodyMap } from '@/components/body-map';
import { Wordmark } from '@/components/wordmark';
import { Colors, Spacing } from '@/constants/theme';
import { GROUPS } from '@/data/exercises';
import { useFigure } from '@/lib/figure';
import { useLaunch } from '@/lib/launch';

const AREA_MS = 170;
const LEAD_TICKS = 1;
// Only iOS shows the figure in its native splash; Android would mask it to a 192dp circle.
const START_OPACITY = Platform.OS === 'ios' ? 1 : 0;
const FADE_IN_MS = 300;
const HOLD_MS = 320;
const EXIT_MS = 380;
const EXIT_AT = AREA_MS * (LEAD_TICKS + GROUPS.length) + HOLD_MS;
const REVEAL_AT = EXIT_AT + EXIT_MS / 2;

type Props = {
  onDone: () => void;
};

export function SplashBody({ onDone }: Props) {
  const { figure } = useFigure();
  const { reveal } = useLaunch();
  const [tick, setTick] = useState(0);
  const exit = useSharedValue(0);
  const appear = useSharedValue(START_OPACITY);
  const overlayStyle = useAnimatedStyle(() => ({ opacity: 1 - exit.get() }));
  const bodyStyle = useAnimatedStyle(() => ({
    opacity: appear.get(),
    transform: [{ scale: 1 + exit.get() * 0.12 }],
  }));

  const done = useEffectEvent(onDone);
  const revealHome = useEffectEvent(reveal);

  useEffect(() => {
    appear.set(withTiming(1, { duration: FADE_IN_MS }));
    exit.set(
      withDelay(EXIT_AT, withTiming(1, { duration: EXIT_MS, easing: Easing.in(Easing.cubic) })),
    );
    const interval = setInterval(() => setTick((current) => current + 1), AREA_MS);
    const revealing = setTimeout(() => revealHome(), REVEAL_AT);
    const finish = setTimeout(() => done(), EXIT_AT + EXIT_MS);
    return () => {
      clearInterval(interval);
      clearTimeout(revealing);
      clearTimeout(finish);
    };
  }, [appear, exit]);

  const lit = GROUPS.slice(0, Math.max(0, tick - LEAD_TICKS)).flatMap((group) => group.slugs);

  return (
    <Animated.View style={[styles.overlay, overlayStyle]} onLayout={() => SplashScreen.hide()}>
      <Animated.View style={bodyStyle}>
        <BodyMap primary={lit} figure={figure} maxScale={0.6} />
        <View style={styles.brand}>
          <Wordmark />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  brand: {
    position: 'absolute',
    top: '100%',
    alignSelf: 'center',
    paddingTop: Spacing.xl,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});
