import { StyleSheet, Text, View } from 'react-native';

import { Countdown } from '@/components/countdown';
import { ExerciseName } from '@/components/exercise-name';
import { RepsRow } from '@/components/reps-row';
import { SetCircles } from '@/components/set-circles';
import { WeightRow } from '@/components/weight-row';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { useAccent } from '@/lib/accent';
import { formatLoad, formatSets } from '@/lib/format';
import { prescribe } from '@/lib/generator';
import { useLanguage } from '@/lib/language';
import { useReps } from '@/lib/reps';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

type Props = {
  exercise: Exercise;
  position: string;
  sets: (number | null)[];
  rest?: { setIndex: number; endsAt: number };
  hold?: { phase: 'ready' | 'hold'; total: number; endsAt: number };
  nextExercise?: Exercise;
  onToggleSet: (setIndex: number) => void;
  onChangeReps: (setIndex: number, reps: number) => void;
  onRestOver: () => void;
  onHoldOver: () => void;
  onHowTo: () => void;
};

function describe(
  t: Translations,
  state: {
    holdPhase?: 'ready' | 'hold';
    setCount: number;
    load: string;
    restSeconds: number;
    isResting: boolean;
    nextSet?: number;
    nextExercise?: Exercise;
    done: string;
  },
): string {
  if (state.holdPhase === 'ready') return t.active.getReady;
  if (state.nextSet === undefined) {
    return state.isResting && state.nextExercise
      ? t.active.nextExercise(t.exerciseName(state.nextExercise))
      : state.done;
  }
  if (state.holdPhase === 'hold') return t.active.setOf(state.nextSet, state.setCount);
  return state.isResting
    ? t.active.nextSet(state.nextSet, state.load)
    : t.active.loadAndRest(state.load, state.restSeconds);
}

function timerFor(
  t: Translations,
  hold: Props['hold'],
  rest: Props['rest'],
  restSeconds: number,
) {
  if (hold) {
    const isReady = hold.phase === 'ready';
    return {
      seconds: hold.total,
      endsAt: hold.endsAt,
      unit: isReady ? t.active.readyUnit : t.active.holdUnit,
      buzzes: isReady ? (1 as const) : (2 as const),
    };
  }
  if (rest) {
    return { seconds: restSeconds, endsAt: rest.endsAt, unit: t.active.restUnit, buzzes: 2 as const };
  }
  return undefined;
}

export function ActiveExercise({
  exercise,
  position,
  sets,
  rest,
  hold,
  nextExercise,
  onToggleSet,
  onChangeReps,
  onRestOver,
  onHoldOver,
  onHowTo,
}: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const { saved: savedReps } = useReps();
  const { saved: savedKg } = useWeights();
  const { restSeconds, startingReps } = prescribe(exercise);
  const name = t.exerciseName(exercise);
  const load = formatLoad(
    t,
    savedReps[exercise.id] ?? startingReps,
    exercise.unit,
    savedKg[exercise.id] ?? startingWeight(exercise),
  );
  const nextIndex = sets.indexOf(null);
  const isComplete = nextIndex === -1;
  const editIndex = rest?.setIndex ?? (isComplete ? sets.length - 1 : undefined);
  const editReps = editIndex === undefined ? null : sets[editIndex];
  const timer = timerFor(t, hold, rest, restSeconds);
  const detail = describe(t, {
    holdPhase: hold?.phase,
    setCount: sets.length,
    load,
    restSeconds,
    isResting: rest !== undefined,
    nextSet: isComplete ? undefined : nextIndex + 1,
    nextExercise,
    done: formatSets(
      sets.filter((value) => value !== null),
      exercise.unit,
    ),
  });

  return (
    <View style={[styles.card, { borderColor: accent }]}>
      <Text style={styles.group}>
        {position} · {t.group[exercise.group]}
      </Text>
      <ExerciseName name={name} onHowTo={onHowTo} />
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
            <Text style={styles.big}>{isComplete ? t.done : t.active.set(nextIndex + 1)}</Text>
            {!isComplete && <Text style={styles.unit}>{t.ofTotal(sets.length)}</Text>}
          </View>
        )}
      </View>
      <Text style={styles.detail} numberOfLines={1}>
        {detail}
      </Text>
      <SetCircles
        exerciseName={name}
        reps={sets}
        unit={exercise.unit}
        onToggle={onToggleSet}
      />
      <RepsRow
        exercise={exercise}
        compact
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
  },
  group: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  hero: {
    height: 62,
    marginTop: Spacing.sm,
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
