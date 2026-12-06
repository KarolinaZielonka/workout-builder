import { StyleSheet, Text, View } from 'react-native';

import { RoundButton } from '@/components/round-button';
import { Colors, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { prescribe } from '@/lib/generator';
import { useReps } from '@/lib/reps';
import { stepReps } from '@/lib/reps-steps';

type Props = {
  exercise: Exercise;
  recorded?: { setNumber: number; reps: number; onChange: (reps: number) => void };
};

export function RepsRow({ exercise, recorded }: Props) {
  const { saved, save } = useReps();
  const value = recorded?.reps ?? saved[exercise.id] ?? prescribe(exercise).startingReps;
  const change = (next: number) => (recorded ? recorded.onChange(next) : save(exercise.id, next));
  const lower = stepReps(exercise, value, -1);
  const higher = stepReps(exercise, value, 1);
  const isTimed = exercise.unit === 'seconds';
  const unit = isTimed ? 'seconds' : 'reps';
  const title = isTimed ? 'Seconds' : 'Reps';
  const label = recorded ? `Set ${recorded.setNumber} ${unit}` : title;

  return (
    <View
      style={styles.row}
      accessibilityRole="adjustable"
      accessibilityLabel={
        recorded ? `${title} done in set ${recorded.setNumber} of ${exercise.name}` : `${title} per set for ${exercise.name}`
      }
      accessibilityValue={{ text: `${value} ${unit}` }}>
      <Text style={styles.label}>{label}</Text>
      <RoundButton
        symbol="−"
        label={`Lower to ${lower} ${unit}`}
        disabled={lower === value}
        onPress={() => change(lower)}
      />
      <View style={styles.value}>
        <Text style={styles.number}>{value}</Text>
        {isTimed && <Text style={styles.unit}>s</Text>}
      </View>
      <RoundButton
        symbol="+"
        label={`Raise to ${higher} ${unit}`}
        disabled={higher === value}
        onPress={() => change(higher)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  label: {
    flex: 1,
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  value: {
    minWidth: 116,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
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
});
