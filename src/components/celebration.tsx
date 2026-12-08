import { StyleSheet } from 'react-native';
import { Confetti } from 'react-native-fast-confetti';

import { Colors } from '@/constants/theme';
import { useAccent } from '@/lib/accent';

export function Celebration() {
  const { accent, accentDim } = useAccent();

  return (
    <Confetti autoplay fadeOutOnEnd colors={[accent, accentDim, Colors.text]} containerStyle={styles.overlay}>
      <Confetti.Flake size={10} radius={5} />
      <Confetti.Flake width={8} height={14} />
      <Confetti.Flake width={8} height={14} radius={4} />
    </Confetti>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
});
