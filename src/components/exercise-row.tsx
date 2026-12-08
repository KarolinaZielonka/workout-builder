import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Props = {
  position: number;
  name: string;
  summary: string;
  isComplete: boolean;
  onPress: () => void;
};

export function ExerciseRow({ position, name, summary, isComplete, onPress }: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.workout.openRow(name, isComplete, summary)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.badge}>
        {isComplete ? (
          <Ionicons name="checkmark" size={18} color={accent} />
        ) : (
          <Text style={styles.position}>{position}</Text>
        )}
      </View>
      <Text style={[styles.name, isComplete && styles.nameDone]} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.summary} numberOfLines={1}>
        {summary}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  badge: {
    width: 24,
    alignItems: 'center',
  },
  position: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  name: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  nameDone: {
    color: Colors.textDim,
  },
  summary: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
