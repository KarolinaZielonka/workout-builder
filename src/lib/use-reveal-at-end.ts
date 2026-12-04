import type { LayoutChangeEvent } from 'react-native';
import {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const REVEAL_DISTANCE = 180;
const START_SCALE = 0.8;

export function useRevealAtEnd() {
  const offset = useSharedValue(0);
  const viewport = useSharedValue(0);
  const content = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
  });

  const revealStyle = useAnimatedStyle(() => {
    const scrollable = content.get() - viewport.get();
    const remaining = Math.max(0, scrollable - offset.get());
    const progress = scrollable <= 0 ? 1 : 1 - Math.min(1, remaining / REVEAL_DISTANCE);
    return {
      opacity: progress,
      transform: [{ scale: interpolate(progress, [0, 1], [START_SCALE, 1]) }],
    };
  });

  return {
    revealStyle,
    scrollProps: {
      onScroll,
      scrollEventThrottle: 16,
      onLayout: (event: LayoutChangeEvent) => viewport.set(event.nativeEvent.layout.height),
      onContentSizeChange: (_width: number, height: number) => content.set(height),
    },
  };
}
