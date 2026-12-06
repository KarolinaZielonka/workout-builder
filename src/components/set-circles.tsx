import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type Props = {
  exerciseName: string;
  reps: (number | null)[];
  unit: 'reps' | 'seconds';
  onToggle: (setIndex: number) => void;
};

export function SetCircles({ exerciseName, reps, unit, onToggle }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>Sets</Text>
      {reps.map((value, index) => {
        const isDone = value !== null;
        return (
          <Pressable
            key={index}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            accessibilityLabel={`${exerciseName}, set ${index + 1}${isDone ? `, ${value} ${unit}` : ''}`}
            hitSlop={4}
            onPress={() => onToggle(index)}
            style={({ pressed }) => [
              styles.circle,
              isDone && styles.circleDone,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.number, isDone && styles.numberDone]}>{value ?? index + 1}</Text>
          </Pressable>
        );
      })}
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
  circle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.textDim,
  },
  circleDone: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  number: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  numberDone: {
    color: Colors.onAccent,
  },
});
