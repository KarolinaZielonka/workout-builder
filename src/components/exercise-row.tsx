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
  disabled?: boolean;
  onPress: () => void;
};

export function ExerciseRow({ position, name, summary, isComplete, disabled, onPress }: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.workout.openRow(name, isComplete, summary)}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.badge}>
        {isComplete ? (
          <Ionicons name="checkmark" size={18} color={accent} />
        ) : (
          <Text style={styles.position}>{position}</Text>
        )}
      </View>
      <View style={styles.detail}>
        <Text style={[styles.name, isComplete && styles.nameDone]}>{name}</Text>
        <Text style={styles.summary}>{summary}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textDim} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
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
  detail: { flex: 1, gap: Spacing.xs },
  name: {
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
