import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { startingWeight, stepWeight, useWeights } from '@/lib/weights';

export function WeightRow({ exercise, compact = false }: { exercise: Exercise; compact?: boolean }) {
  const { saved, save } = useWeights();
  const start = startingWeight(exercise);
  if (start === undefined) return null;

  const savedKg = saved[exercise.id];
  const kg = savedKg ?? start;
  const lower = stepWeight(exercise, kg, -1);
  const higher = stepWeight(exercise, kg, 1);
  const perDumbbell = exercise.equipment === 'dumbbell' ? ' Per dumbbell.' : '';

  return (
    <View style={styles.container}>
      <View
        style={styles.row}
        accessibilityRole="adjustable"
        accessibilityLabel={`Weight for ${exercise.name}`}
        accessibilityValue={{ text: `${kg} kilograms` }}>
        <Text style={styles.label}>Weight</Text>
        <RoundButton
          symbol="−"
          label={`Lower weight to ${lower} kilograms`}
          disabled={lower === kg}
          onPress={() => save(exercise.id, lower)}
        />
        <View style={styles.value}>
          <Text style={styles.number}>{kg}</Text>
          <Text style={styles.unit}>kg</Text>
        </View>
        <RoundButton
          symbol="+"
          label={`Raise weight to ${higher} kilograms`}
          disabled={higher === kg}
          onPress={() => save(exercise.id, higher)}
        />
      </View>
      {!compact && (
        <Text style={styles.caption}>
          {savedKg === undefined
            ? `Suggested starting point. Adjust to what feels right.${perDumbbell}`
            : `Saved for next time.${perDumbbell}`}
        </Text>
      )}
    </View>
  );
}

function RoundButton({
  symbol,
  label,
  disabled,
  onPress,
}: {
  symbol: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && styles.buttonPressed,
      ]}>
      <Text style={styles.symbol}>{symbol}</Text>
    </Pressable>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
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
    minWidth: 84,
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
  caption: {
    color: Colors.textDim,
    fontSize: 13,
  },
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  buttonDisabled: {
    opacity: 0.35,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  symbol: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '500',
    lineHeight: 26,
  },
});
