import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Countdown } from '@/components/countdown';
import { RepsRow } from '@/components/reps-row';
import { SetCircles } from '@/components/set-circles';
import { WeightRow } from '@/components/weight-row';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { type Exercise, GROUP_LABEL } from '@/data/exercises';
import { formatLoad, formatSets } from '@/lib/format';
import { prescribe } from '@/lib/generator';
import { useReps } from '@/lib/reps';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

type Props = {
  exercise: Exercise;
  position: string;
  sets: (number | null)[];
  rest?: { setIndex: number; endsAt: number };
  hold?: { phase: 'ready' | 'hold'; total: number; endsAt: number };
  nextExerciseName?: string;
  onToggleSet: (setIndex: number) => void;
  onChangeReps: (setIndex: number, reps: number) => void;
  onRestOver: () => void;
  onHoldOver: () => void;
  onHowTo: () => void;
};

function describe(state: {
  holdPhase?: 'ready' | 'hold';
  setCount: number;
  load: string;
  restSeconds: number;
  isResting: boolean;
  nextSet?: number;
  nextExerciseName?: string;
  done: string;
}): string {
  if (state.holdPhase === 'ready') return 'Get into position';
  if (state.holdPhase === 'hold') return `Set ${state.nextSet} of ${state.setCount}`;
  if (state.nextSet === undefined) {
    return state.isResting && state.nextExerciseName ? `Next: ${state.nextExerciseName}` : state.done;
  }
  return state.isResting
    ? `Next: set ${state.nextSet} · ${state.load}`
    : `${state.load} · rest ${state.restSeconds} s`;
}

function timerFor(hold: Props['hold'], rest: Props['rest'], restSeconds: number) {
  if (hold) {
    const isReady = hold.phase === 'ready';
    return {
      seconds: hold.total,
      endsAt: hold.endsAt,
      unit: isReady ? 's to get ready' : 's hold',
      buzzes: isReady ? (1 as const) : (2 as const),
    };
  }
  if (rest) return { seconds: restSeconds, endsAt: rest.endsAt, unit: 's rest', buzzes: 2 as const };
  return undefined;
}

export function ActiveExercise({
  exercise,
  position,
  sets,
  rest,
  hold,
  nextExerciseName,
  onToggleSet,
  onChangeReps,
  onRestOver,
  onHoldOver,
  onHowTo,
}: Props) {
  const { saved: savedReps } = useReps();
  const { saved: savedKg } = useWeights();
  const { restSeconds, startingReps } = prescribe(exercise);
  const load = formatLoad(
    savedReps[exercise.id] ?? startingReps,
    exercise.unit,
    savedKg[exercise.id] ?? startingWeight(exercise),
  );
  const nextIndex = sets.indexOf(null);
  const isComplete = nextIndex === -1;
  const editIndex = rest?.setIndex ?? (isComplete ? sets.length - 1 : undefined);
  const editReps = editIndex === undefined ? null : sets[editIndex];
  const timer = timerFor(hold, rest, restSeconds);
  const detail = describe({
    holdPhase: hold?.phase,
    setCount: sets.length,
    load,
    restSeconds,
    isResting: rest !== undefined,
    nextSet: isComplete ? undefined : nextIndex + 1,
    nextExerciseName,
    done: formatSets(
      sets.filter((value) => value !== null),
      exercise.unit,
    ),
  });

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.group}>
          {position} · {GROUP_LABEL[exercise.group]}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`How to do ${exercise.name}`}
          hitSlop={12}
          onPress={onHowTo}
          style={({ pressed }) => [styles.howTo, pressed && styles.pressed]}>
          <Text style={styles.howToLabel}>How to</Text>
        </Pressable>
      </View>
      <Text style={styles.name}>{exercise.name}</Text>
      <View style={styles.hero}>
        {timer && (
          <Countdown
            key={timer.endsAt}
            seconds={timer.seconds}
            endsAt={timer.endsAt}
            unit={timer.unit}
            buzzes={timer.buzzes}
            onOver={hold ? onHoldOver : onRestOver}
          />
        )}
        {!timer && (
          <View style={styles.numbers}>
            <Text style={styles.big}>{isComplete ? 'Done' : `Set ${nextIndex + 1}`}</Text>
            {!isComplete && <Text style={styles.unit}>of {sets.length}</Text>}
          </View>
        )}
      </View>
      <Text style={styles.detail} numberOfLines={1}>
        {detail}
      </Text>
      <SetCircles
        exerciseName={exercise.name}
        reps={sets}
        unit={exercise.unit}
        onToggle={onToggleSet}
      />
      <RepsRow
        exercise={exercise}
        recorded={
          editIndex === undefined || editReps === null
            ? undefined
            : {
                setNumber: editIndex + 1,
                reps: editReps,
                onChange: (reps) => onChangeReps(editIndex, reps),
              }
        }
      />
      <WeightRow exercise={exercise} compact />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.accent,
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
  howTo: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  howToLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  hero: {
    height: 62,
    marginTop: Spacing.md,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  big: {
    color: Colors.text,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
  detail: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
    marginTop: Spacing.sm,
    fontVariant: ['tabular-nums'],
  },
});
