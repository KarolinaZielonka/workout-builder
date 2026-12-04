import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export const EFFORT_LABELS = ['Easy', 'Moderate', 'Hard', 'Very hard', 'Maximum'];

type Props = {
  value: number | undefined;
  onChange: (value: number) => void;
};

export function EffortRating({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>How hard was it?</Text>
        <Text style={styles.selected}>
          {value === undefined ? 'Tap to rate' : EFFORT_LABELS[value - 1]}
        </Text>
      </View>
      <View style={styles.row} accessibilityRole="radiogroup">
        {EFFORT_LABELS.map((label, index) => {
          const level = index + 1;
          const selected = value === level;
          return (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${level}, ${label}`}
              onPress={() => onChange(level)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.number, selected && styles.numberSelected]}>{level}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  label: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  selected: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  option: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  optionSelected: {
    backgroundColor: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  number: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  numberSelected: {
    color: Colors.onAccent,
  },
});
