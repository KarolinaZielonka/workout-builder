import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRef, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Spacing } from '@/constants/theme';
import { useLanguage } from '@/lib/language';

const THRESHOLD_RATIO = 0.33;
const FLICK_VELOCITY = -800;
const FLY_OUT_MS = 160;

type Props = {
  enabled: boolean;
  onSwap: () => boolean;
  children: ReactNode;
};

export function SwipeToSwap({ enabled, onSwap, children }: Props) {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const threshold = width * THRESHOLD_RATIO;
  const translateX = useSharedValue(0);
  const isPastThreshold = useRef(false);

  const finishSwap = () => {
    if (!onSwap()) translateX.set(withSpring(0));
  };

  const pan = usePanGesture({
    enabled,
    runOnJS: true,
    activeOffsetX: -12,
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      const x = Math.min(0, event.translationX);
      translateX.set(x);
      const isPast = x < -threshold;
      if (isPast !== isPastThreshold.current) {
        isPastThreshold.current = isPast;
        if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
      }
    },
    onDeactivate: (event) => {
      isPastThreshold.current = false;
      const shouldSwap =
        !event.canceled && (event.translationX < -threshold || event.velocityX < FLICK_VELOCITY);
      if (!shouldSwap) {
        translateX.set(withSpring(0));
        return;
      }
      translateX.set(
        withTiming(-width, { duration: FLY_OUT_MS }, (finished) => {
          if (finished) scheduleOnRN(finishSwap);
        }),
      );
    },
  });

  const cardStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(1, -translateX.get() / width),
    transform: [{ translateX: translateX.get() }],
  }));
  const hintStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, -translateX.get() / threshold),
  }));

  return (
    <View>
      <Animated.View style={[styles.hint, hintStyle]} pointerEvents="none">
        <Ionicons name="swap-horizontal" size={22} color={Colors.text} />
        <Text style={styles.hintLabel}>{t.workout.swap}</Text>
      </Animated.View>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <Animated.View style={cardStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    paddingRight: Spacing.lg,
  },
  hintLabel: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
});
