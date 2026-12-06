import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RepsRow } from '@/components/reps-row';
import { RestPill } from '@/components/rest-pill';
import { SwipeToSwap } from '@/components/swipe-to-swap';
import { WeightRow } from '@/components/weight-row';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { type Exercise, GROUP_LABEL } from '@/data/exercises';
import { prescribe } from '@/lib/generator';

type Props = {
  exercise: Exercise;
  position: number;
  sets: number;
  onSwap: () => boolean;
  onHowTo: () => void;
};

export function PlannedExercise({ exercise, position, sets, onSwap, onHowTo }: Props) {
  const { target, restSeconds } = prescribe(exercise, sets);

  return (
    <SwipeToSwap enabled onSwap={onSwap}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.group}>
            {position} · {GROUP_LABEL[exercise.group]}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Swap ${exercise.name} for another exercise`}
            hitSlop={12}
            onPress={onSwap}
            style={({ pressed }) => [styles.swap, pressed && styles.pressed]}>
            <Text style={styles.swapLabel}>Swap</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${exercise.name}, ${sets} sets of ${target}. Open instructions.`}
          onPress={onHowTo}
          style={({ pressed }) => pressed && styles.pressed}>
          <Text style={styles.name}>{exercise.name}</Text>
          <View style={styles.numbers}>
            <Text style={styles.big}>{sets}</Text>
            <Text style={styles.unit}>sets</Text>
            <Text style={styles.times}>×</Text>
            <Text style={styles.big}>{target}</Text>
            {exercise.unit === 'reps' && <Text style={styles.unit}>reps</Text>}
          </View>
        </Pressable>
        <View style={styles.restRow}>
          <RestPill seconds={restSeconds} />
          <Text style={styles.hint}>Tap for how-to</Text>
        </View>
        <RepsRow exercise={exercise} />
        <WeightRow exercise={exercise} />
      </View>
    </SwipeToSwap>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  group: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  swap: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  swapLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  name: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: Spacing.md,
  },
  big: {
    color: Colors.text,
    fontSize: 40,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
  times: {
    color: Colors.textDim,
    fontSize: 22,
    marginHorizontal: Spacing.xs,
  },
  hint: {
    color: Colors.textDim,
    fontSize: 14,
  },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
});
