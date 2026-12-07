import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciseName } from '@/components/exercise-name';
import { RepsRow } from '@/components/reps-row';
import { RestPill } from '@/components/rest-pill';
import { SwipeToSwap } from '@/components/swipe-to-swap';
import { WeightRow } from '@/components/weight-row';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { type Exercise, GROUP_LABEL } from '@/data/exercises';
import { prescribe } from '@/lib/generator';
import { useReps } from '@/lib/reps';

type Props = {
  exercise: Exercise;
  position: number;
  sets: number;
  onSwap: () => boolean;
  onHowTo: () => void;
};

export function PlannedExercise({ exercise, position, sets, onSwap, onHowTo }: Props) {
  const { saved } = useReps();
  const { restSeconds, startingReps } = prescribe(exercise, sets);
  const reps = saved[exercise.id] ?? startingReps;
  const unit = exercise.unit === 'seconds' ? 's' : 'reps';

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
            onPress={onSwap}
            style={({ pressed }) => [styles.swap, pressed && styles.pressed]}>
            <Ionicons name="swap-horizontal" size={20} color={Colors.textDim} />
          </Pressable>
        </View>
        <ExerciseName name={exercise.name} onHowTo={onHowTo} />
        <View
          style={styles.numbers}
          accessible
          accessibilityLabel={`${sets} sets of ${reps} ${exercise.unit}`}>
          <Text style={styles.big}>{sets}</Text>
          <Text style={styles.unit}>sets</Text>
          <Text style={styles.times}>×</Text>
          <Text style={styles.big}>{reps}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>
        <View style={styles.restRow}>
          <RestPill seconds={restSeconds} />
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
    width: 44,
    height: 44,
    marginVertical: -Spacing.sm,
    marginRight: -Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: Spacing.sm,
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
  restRow: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
  },
});
