import { useRef, type ReactNode } from 'react';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

const ENTER_MS = 280;
const EXIT_MS = 140;
const STAGGER_MS = 60;

type Props = {
  index: number;
  isFocus: boolean;
  onReveal: (y: number) => void;
  children: ReactNode;
};

export function WorkoutCard({ index, isFocus, onReveal, children }: Props) {
  const isRevealed = useRef(false);

  return (
    <Animated.View
      entering={FadeInDown.duration(ENTER_MS).delay(index * STAGGER_MS)}
      exiting={FadeOut.duration(EXIT_MS)}
      layout={LinearTransition.duration(ENTER_MS)}
      onLayout={(event) => {
        if (isFocus && !isRevealed.current) onReveal(event.nativeEvent.layout.y);
        isRevealed.current = isFocus;
      }}>
      {children}
    </Animated.View>
  );
}
