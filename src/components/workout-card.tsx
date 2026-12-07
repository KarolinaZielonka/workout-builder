import { useRef, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';

const ENTER_MS = 280;
const EXIT_MS = 140;
const STAGGER_MS = 60;

type Props = {
  index: number;
  isFocus: boolean;
  isClipped: boolean;
  onReveal: (y: number) => void;
  children: ReactNode;
};

export function WorkoutCard({ index, isFocus, isClipped, onReveal, children }: Props) {
  const isRevealed = useRef(false);

  return (
    <Animated.View
      entering={FadeInDown.duration(ENTER_MS).delay(index * STAGGER_MS)}
      exiting={FadeOut.duration(EXIT_MS)}
      layout={LinearTransition.duration(ENTER_MS)}
      style={isClipped && styles.clip}
      onLayout={(event) => {
        if (isFocus && !isRevealed.current) onReveal(event.nativeEvent.layout.y);
        isRevealed.current = isFocus;
      }}>
      <Animated.View key={isFocus ? 'focus' : 'row'} entering={FadeIn.duration(ENTER_MS)}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    borderRadius: Radius.card,
  },
});
