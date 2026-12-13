import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Props = {
  position: number;
  name: string;
  summary: string;
  isComplete: boolean;
  isCurrent: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function ExerciseRow({
  position,
  name,
  summary,
  isComplete,
  isCurrent,
  disabled,
  onPress,
}: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.workout.openRow(name, isComplete, summary)}
      accessibilityState={{ selected: isCurrent, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, isCurrent && styles.current, pressed && styles.pressed]}>
      <View style={styles.badge}>
        {isComplete ? (
          <Ionicons name="checkmark" size={18} color={accent} />
        ) : (
          <Text style={[styles.position, isCurrent && { color: accent }]}>{position}</Text>
        )}
      </View>
      <View style={styles.detail}>
        {isCurrent && (
          <Text style={[styles.currentLabel, { color: accent }]}>{t.tracking.currentExercise}</Text>
        )}
        <Text style={[styles.name, isComplete && styles.nameDone]}>{name}</Text>
        <Text style={styles.summary}>{summary}</Text>
      </View>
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
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.inset,
    backgroundColor: Colors.card,
  },
  currentLabel: { ...Typography.label },
  current: { backgroundColor: Colors.cardRaised },
  pressed: {
    opacity: 0.7,
  },
  badge: {
    width: 20,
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
    ...Typography.caption,
    fontVariant: ['tabular-nums'],
  },
});
