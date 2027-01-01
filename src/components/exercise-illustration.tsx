import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { ILLUSTRATION_SOURCE_URL, type ExerciseIllustration } from '@/data/exercise-illustrations';
import { useAccent } from '@/lib/accent';

type Props = {
  illustration: ExerciseIllustration;
  name: string;
  labels: { start: string; end: string; credit: string };
};

export function ExerciseIllustrationCard({ illustration, name, labels }: Props) {
  const { accent } = useAccent();
  const frames = [
    { key: 'start', source: illustration.start, label: labels.start },
    { key: 'end', source: illustration.end, label: labels.end },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.frames}>
        {frames.map(({ key, source, label }) => (
          <View key={key} style={styles.frame}>
            <Image
              source={source}
              style={styles.image}
              contentFit="contain"
              tintColor={accent}
              accessibilityLabel={`${name}, ${label}`}
            />
            <Text style={styles.frameLabel}>{label}</Text>
          </View>
        ))}
      </View>
      <Link href={ILLUSTRATION_SOURCE_URL} asChild>
        <Pressable
          accessibilityRole="link"
          style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
          <Text style={styles.creditText}>{labels.credit}</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  frames: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  frame: {
    flex: 1,
    gap: Spacing.sm,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  frameLabel: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  credit: {
    minHeight: 44,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  creditText: {
    color: Colors.textDim,
    fontSize: 12,
    textAlign: 'center',
  },
});
