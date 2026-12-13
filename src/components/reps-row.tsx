import { StyleSheet, Text, View } from 'react-native';

import { RoundButton } from '@/components/round-button';
import { Colors, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { prescribe } from '@/lib/generator';
import { useLanguage } from '@/lib/language';
import { useReps } from '@/lib/reps';
import { stepReps } from '@/lib/reps-steps';

type Props = {
  exercise: Exercise;
  compact?: boolean;
  recorded?: { setNumber?: number; reps: number; onChange: (reps: number) => void };
};

export function RepsRow({ exercise, compact = false, recorded }: Props) {
  const { t } = useLanguage();
  const { saved, save } = useReps();
  const { target, startingReps } = prescribe(exercise);
  const value = recorded?.reps ?? saved[exercise.id] ?? startingReps;
  const change = (next: number) => (recorded ? recorded.onChange(next) : save(exercise.id, next));
  const lower = stepReps(exercise, value, -1);
  const higher = stepReps(exercise, value, 1);
  const { unit } = exercise;
  const isTimed = unit === 'seconds';
  const name = t.exerciseName(exercise);
  const label = recorded?.setNumber
    ? t.reps.recordedLabel(recorded.setNumber, unit)
    : t.reps.label(unit);

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View style={styles.row}>
        <View
          style={styles.labelWrap}
          accessible
          accessibilityRole="adjustable"
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) =>
            change(nativeEvent.actionName === 'increment' ? higher : lower)
          }
          accessibilityLabel={
            recorded?.setNumber
              ? t.reps.doneIn(unit, recorded.setNumber, name)
              : t.reps.perSet(unit, name)
          }
          accessibilityValue={{ text: t.amount(value, unit) }}>
          <Text style={styles.label}>{label}</Text>
        </View>
        <View style={[styles.controls, compact && styles.compactControls]}>
          <RoundButton
            symbol="−"
            label={t.reps.lowerTo(lower, unit)}
            disabled={lower === value}
            onPress={() => change(lower)}
          />
          <View style={styles.value}>
            <View style={styles.amount}>
              <Text style={styles.number}>{value}</Text>
              {isTimed && <Text style={styles.unit}>s</Text>}
            </View>
          </View>
          <RoundButton
            symbol="+"
            label={t.reps.raiseTo(higher, unit)}
            disabled={higher === value}
            onPress={() => change(higher)}
          />
        </View>
      </View>
      {!compact && !recorded && <Text style={styles.caption}>{t.reps.aim(target, unit)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  compact: { marginTop: Spacing.xs, paddingTop: Spacing.xs },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  controls: {
    flexGrow: 1,
    flexBasis: 212,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactControls: { flexBasis: 194 },
  labelWrap: { flexGrow: 1, flexBasis: 68 },
  label: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  value: {
    flexGrow: 1,
    flexBasis: 104,
    flexShrink: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  number: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  caption: {
    color: Colors.textDim,
    fontSize: 13,
  },
});
