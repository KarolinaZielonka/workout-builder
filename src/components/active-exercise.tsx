import { StyleSheet, Text, View } from 'react-native';

import { Countdown } from '@/components/countdown';
import { ExerciseName } from '@/components/exercise-name';
import { RepsRow } from '@/components/reps-row';
import { SetCircles } from '@/components/set-circles';
import { WeightRow } from '@/components/weight-row';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { useAccent } from '@/lib/accent';
import { formatLoad, formatPerformance, formatSets } from '@/lib/format';
import { prescribe } from '@/lib/generator';
import { useHistory } from '@/lib/history';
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
  weights?: (number | null)[];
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

function timerFor(t: Translations, hold: Props['hold'], rest: Props['rest'], restSeconds: number) {
  if (hold) {
    const isReady = hold.phase === 'ready';
    return {
      seconds: hold.total,
      endsAt: hold.endsAt,
      unit: isReady ? t.active.readyUnit : t.active.holdUnit,
    };
  }
  if (rest) {
    return { seconds: restSeconds, endsAt: rest.endsAt, unit: t.active.restUnit };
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
  weights,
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
  const { workouts } = useHistory();
  const previous = workouts
    .find((item) => item.exercises.some((row) => row.id === exercise.id && row.setsDone > 0))
    ?.exercises.find((row) => row.id === exercise.id);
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
      <View style={styles.header}>
        <Text style={[styles.group, { color: accent }]}>
          {position} · {t.group[exercise.group]}
        </Text>
        <Text style={styles.set}>
          {isComplete ? t.done : t.active.setOf(nextIndex + 1, sets.length)}
        </Text>
      </View>
      <ExerciseName name={name} onHowTo={onHowTo} />
      <View style={styles.hero}>
        {timer ? (
          <Countdown
            key={timer.endsAt}
            seconds={timer.seconds}
            endsAt={timer.endsAt}
            unit={timer.unit}
          />
        ) : (
          <Text style={[styles.big, { color: accent }]}>{isComplete ? detail : load}</Text>
        )}
        {timer && <Text style={styles.detail}>{detail}</Text>}
        {!timer && !isComplete && (
          <Text style={styles.detail}>
            {t.workout.rest} · {restSeconds} s
          </Text>
        )}
      </View>
      {previous && (
        <Text style={styles.detail}>
          {t.tracking.last} · {formatPerformance(t, previous, exercise.unit)}
        </Text>
      )}
      {!hold && (
        <>
          <SetCircles
            exerciseName={name}
            reps={sets}
            weights={weights}
            unit={exercise.unit}
            onToggle={onToggleSet}
          />
          {sets.some((value) => value !== null) && (
            <Text style={styles.hint}>{t.tracking.editHint}</Text>
          )}
          {!isComplete && (
            <>
              {rest && <Text style={styles.next}>{t.tracking.next}</Text>}
              <RepsRow exercise={exercise} compact />
              <WeightRow exercise={exercise} compact />
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  group: { ...Typography.label },
  set: { ...Typography.caption, color: Colors.text },
  hero: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.inset,
    backgroundColor: Colors.background,
  },
  big: { ...Typography.metric },
  detail: { ...Typography.caption, color: Colors.textDim, marginTop: Spacing.sm },
  hint: {
    ...Typography.caption,
    color: Colors.textDim,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  next: { ...Typography.label, color: Colors.text, marginTop: Spacing.md },
});
