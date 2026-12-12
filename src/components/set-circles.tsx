import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Props = {
  exerciseName: string;
  reps: (number | null)[];
  weights?: (number | null)[];
  unit: 'reps' | 'seconds';
  onToggle: (setIndex: number) => void;
};

export function SetCircles({ exerciseName, reps, weights, unit, onToggle }: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const next = reps.indexOf(null);
  return (
    <View style={styles.row}>
      {reps.map((value, index) => {
        const done = value !== null;
        const kg = weights?.[index];
        const weight = kg == null ? undefined : t.kg(kg);
        const label = done
          ? [t.tracking.edit(index + 1), t.amount(value, unit), weight].filter(Boolean).join(', ')
          : t.setCircles.set(exerciseName, index + 1);
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => onToggle(index)}
            style={({ pressed }) => [
              styles.tile,
              index === next && { borderColor: accent },
              done && { backgroundColor: accent },
              pressed && styles.pressed,
            ]}>
            <View style={styles.title}>
              {done && <Ionicons name="checkmark" size={14} color={Colors.onAccent} />}
              <Text style={[styles.label, done && styles.done]}>{t.active.set(index + 1)}</Text>
            </View>
            {done && <Text style={[styles.value, styles.done]}>{t.load(value, unit)}</Text>}
            {done && weight && <Text style={[styles.value, styles.done]}>{weight}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md },
  tile: {
    flexGrow: 1,
    flexBasis: 76,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    backgroundColor: Colors.cardRaised,
    borderRadius: Radius.inset,
    borderWidth: 1,
    borderColor: Colors.cardRaised,
  },
  title: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  label: { ...Typography.caption, flexShrink: 1, color: Colors.text, textAlign: 'center' },
  value: { ...Typography.caption, textAlign: 'center' },
  done: { color: Colors.onAccent },
  pressed: { opacity: 0.75 },
});
