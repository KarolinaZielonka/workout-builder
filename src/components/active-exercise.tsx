import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Countdown } from '@/components/countdown';
import { ExerciseName } from '@/components/exercise-name';
import { RepsRow } from '@/components/reps-row';
import { SetCircles } from '@/components/set-circles';
import { SetEditor } from '@/components/set-editor';
import { WeightRow } from '@/components/weight-row';
import { WorkoutOverview } from '@/components/workout-overview';
import { Colors, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { compactLoad, formatLoad, formatPerformance, formatSets } from '@/lib/format';
import { prescribe } from '@/lib/generator';
import { useHistory } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import type { useSession } from '@/lib/session';

type Props = {
  session: ReturnType<typeof useSession>;
  exercise: Exercise;
  workout: Exercise[];
  onFinishEarly: () => void;
};

type Selection = { exercise: Exercise; index: number };

export function ActiveExercise({ session, exercise, workout, onFinishEarly }: Props) {
  const { t } = useLanguage();
  const router = useRouter();
  const compact = useWindowDimensions().height < 740;
  const { accent } = useAccent();
  const [editing, setEditing] = useState<Selection>();
  const { repsBySet, kgBySet, hold, targetFor } = session;
  const sets = repsBySet[exercise.id];
  const next = sets.indexOf(null);
  const nextExercise = workout.find(
    (item) => item !== exercise && repsBySet[item.id].includes(null),
  );
  const position = t.of(workout.indexOf(exercise) + 1, workout.length);
  const name = t.exerciseName(exercise);

  return (
    <>
      <ScrollView
        key={exercise.id}
        style={styles.screen}
        contentContainerStyle={[styles.content, compact && styles.compactContent]}
        showsVerticalScrollIndicator={false}>
        <View>
          <View style={styles.header}>
            <Text style={[styles.group, { color: accent }]}>
              {t.group[exercise.group]} · {position}
            </Text>
            <Text style={styles.detail}>
              {next < 0 ? t.done : t.active.setOf(next + 1, sets.length)}
            </Text>
          </View>
          <ExerciseName
            active
            name={name}
            onHowTo={() =>
              router.push({
                pathname: '/exercise/[id]',
                params: { id: exercise.id, sets: String(sets.length) },
              })
            }
          />
        </View>

        <ExerciseMetric
          exercise={exercise}
          session={session}
          workout={workout}
          nextExercise={nextExercise}
        />

        <SetCircles
          exerciseName={name}
          reps={sets}
          weights={kgBySet[exercise.id]}
          targets={sets.map((_, index) => targetFor(exercise, index))}
          unit={exercise.unit}
          disabled={!!hold}
          onEdit={(index) => setEditing({ exercise, index })}
        />
        <SetControls exercise={exercise} session={session} index={next} />
      </ScrollView>

      <WorkoutOverview
        session={session}
        workout={workout}
        next={nextExercise}
        onFinishEarly={onFinishEarly}
      />
      {editing && (
        <EditSelection selection={editing} session={session} close={() => setEditing(undefined)} />
      )}
    </>
  );
}

type MetricProps = Omit<Props, 'onFinishEarly'> & { nextExercise?: Exercise };

function ExerciseMetric({ exercise, session, workout, nextExercise }: MetricProps) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const { width, height } = useWindowDimensions();
  const { rest, hold, repsBySet, targetFor } = session;
  const sets = repsBySet[exercise.id];
  const index = sets.indexOf(null);
  const target = targetFor(exercise, index);
  const resting = workout.find((item) => item.id === rest?.exerciseId);
  const timer = hold ?? rest;
  const load = formatLoad(t, target.reps, exercise.unit, target.kg);
  const metric =
    index < 0
      ? formatSets(
          sets.filter((v) => v !== null),
          exercise.unit,
        )
      : compactLoad(t, target, exercise.unit);
  const fontSize = Math.min(
    height < 740 ? 44 : 54,
    (width - Spacing.xl) / Math.max(6, metric.length * 0.57),
  );
  const timerLabel = hold?.phase === 'ready' ? t.active.readyUnit : t.active.holdUnit;
  const detail = () => {
    if (hold?.phase === 'elapsed') return t.tracking.elapsed;
    if (hold?.phase === 'ready') return t.active.getReady;
    if (hold) return load;
    if (rest && index !== -1) return t.active.nextSet(index + 1, load);
    if (index < 0)
      return nextExercise ? t.active.nextExercise(t.exerciseName(nextExercise)) : t.done;
    return t.workout.rest + ' · ' + t.load(prescribe(exercise).restSeconds, 'seconds');
  };

  return (
    <View style={styles.hero}>
      <View style={[styles.metric, height < 740 && styles.compactMetric]}>
        {timer ? (
          <Countdown
            key={timer.endsAt}
            seconds={hold?.total ?? prescribe(resting ?? exercise).restSeconds}
            endsAt={timer.endsAt}
            unit={hold ? timerLabel : t.active.restUnit}
          />
        ) : (
          <Text
            accessibilityLabel={index < 0 ? metric : load}
            style={[styles.big, { color: accent, fontSize }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}>
            {metric}
          </Text>
        )}
      </View>
      <Text style={styles.detail} numberOfLines={1}>
        {detail()}
      </Text>
      <PreviousPerformance exercise={exercise} />
    </View>
  );
}

function PreviousPerformance({ exercise }: { exercise: Exercise }) {
  const { t } = useLanguage();
  const { workouts } = useHistory();
  const previous = workouts
    .find((item) => item.exercises.some((row) => row.id === exercise.id && row.setsDone > 0))
    ?.exercises.find((row) => row.id === exercise.id);
  return (
    <Text style={styles.previous} numberOfLines={1}>
      {previous && t.tracking.last + ' · ' + formatPerformance(t, previous, exercise.unit)}
    </Text>
  );
}

type SetProps = Pick<Props, 'exercise' | 'session'> & { index: number };

function SetControls({ exercise, session, index }: SetProps) {
  const { t } = useLanguage();
  const { hold, targetFor, planSet } = session;
  const { reps, kg } = targetFor(exercise, index);
  return (
    <View style={styles.controls}>
      {hold && hold.phase !== 'ready' && (
        <Pressable accessibilityRole="button" onPress={session.cancelHold} style={styles.cancel}>
          <Text style={styles.detail}>{t.tracking.cancelHold}</Text>
        </Pressable>
      )}
      {!hold && index >= 0 && (
        <>
          <RepsRow
            exercise={exercise}
            compact
            recorded={{ reps, onChange: (value) => planSet(exercise.id, index, value) }}
          />
          {kg !== undefined && (
            <WeightRow
              exercise={exercise}
              compact
              recorded={{ kg, onChange: (value) => planSet(exercise.id, index, reps, value) }}
            />
          )}
        </>
      )}
    </View>
  );
}

function EditSelection({
  session,
  selection,
  close,
}: Pick<Props, 'session'> & { selection: Selection; close: () => void }) {
  const { exercise, index } = selection;
  const sets = session.repsBySet[exercise.id];
  const recorded = sets[index];
  const current = sets.indexOf(null);
  const target = session.targetFor(exercise, index);

  const remove = () => {
    session.removeSet(exercise.id, index);
    close();
  };
  return (
    <SetEditor
      exercise={exercise}
      index={index}
      currentSet={
        current >= 0 && current !== index && recorded === null
          ? { number: current + 1, ...session.targetFor(exercise, current) }
          : undefined
      }
      reps={recorded ?? target.reps}
      kg={target.kg}
      onSave={(reps, kg) => {
        if (recorded === null) {
          session.planSet(exercise.id, index, reps, kg === target.kg ? undefined : kg);
        } else {
          session.editSet(exercise.id, index, reps, kg);
        }
        close();
      }}
      onRemove={recorded === null ? undefined : remove}
      onCancel={close}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  compactContent: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  group: { ...Typography.label },
  hero: { flexGrow: 1, justifyContent: 'center', gap: Spacing.xs },
  metric: { minHeight: 84, justifyContent: 'center' },
  compactMetric: { minHeight: 66 },
  big: { ...Typography.metric, letterSpacing: -1, textAlign: 'center' },
  detail: { ...Typography.caption, color: Colors.textDim, textAlign: 'center' },
  previous: { ...Typography.caption, color: Colors.textDim, textAlign: 'center', minHeight: 20 },
  controls: { minHeight: 110, justifyContent: 'center' },
  cancel: { minHeight: 48, justifyContent: 'center' },
});
