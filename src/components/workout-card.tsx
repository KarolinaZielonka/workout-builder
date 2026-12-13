import type { ReactNode } from 'react';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

const ENTER_MS = 280;
const EXIT_MS = 140;
const STAGGER_MS = 60;

type Props = {
  index: number;
  children: ReactNode;
};

export function WorkoutCard({ index, children }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.duration(ENTER_MS).delay(index * STAGGER_MS)}
      exiting={FadeOut.duration(EXIT_MS)}
      layout={LinearTransition.duration(ENTER_MS)}>
      {children}
    </Animated.View>
  );
}
