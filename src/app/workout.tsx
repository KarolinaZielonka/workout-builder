import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';

import { ActiveExercise } from '@/components/active-exercise';
import { Celebration } from '@/components/celebration';
import { ConfirmSheet } from '@/components/confirm-sheet';
import { ExerciseRow } from '@/components/exercise-row';
import { PlannedExercise } from '@/components/planned-exercise';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenFooter } from '@/components/screen-footer';
import { UndoToast } from '@/components/undo-toast';
import { WorkoutCard } from '@/components/workout-card';
import { WorkoutProgress } from '@/components/workout-progress';
import { WorkoutSummary } from '@/components/workout-summary';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import type { Translations } from '@/i18n/en';
import { formatLoad, formatSets, groupsTitle } from '@/lib/format';
import { estimateMinutes, prescribe } from '@/lib/generator';
import { useHistory } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import { useReps } from '@/lib/reps';
import { useSession } from '@/lib/session';
import { type PlanParams, usePlan } from '@/lib/use-plan';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

function isDone(reps: number | null): reps is number {
  return reps !== null;
}

function KeepAwake() {
  useKeepAwake();
  return null;
}

function footerLabelFor(
  t: Translations,
  state: {
    isStarted: boolean;
    holdPhase?: 'ready' | 'hold';
    isResting: boolean;
    isAllDone: boolean;
    nextSet: number;
    holdSeconds?: number;
  },
): string {
  if (!state.isStarted) return t.workout.start;
  if (state.holdPhase) return state.holdPhase === 'ready' ? t.workout.cancel : t.workout.stop;
  if (state.isResting) return t.workout.skipRest;
  if (state.isAllDone) return t.workout.finish;
  if (state.nextSet === -1) return t.workout.backToNext;
  return state.holdSeconds === undefined
    ? t.workout.doneSet(state.nextSet + 1)
    : t.workout.startHold(state.nextSet + 1, state.holdSeconds);
}

function rowSummary(
  t: Translations,
  exercise: Exercise,
  sets: (number | null)[],
  reps?: number,
  kg?: number,
) {
  const done = sets.filter(isDone);
  if (done.length === sets.length) return formatSets(done, exercise.unit);
  if (done.length > 0) return t.setsOf(done.length, sets.length);
  const load = formatLoad(
    t,
    reps ?? prescribe(exercise).startingReps,
    exercise.unit,
    kg ?? startingWeight(exercise),
  );
  return `${sets.length} × ${load}`;
}

export default function WorkoutScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { request, resumed, plan, round, swap, shuffle, undoToast, undoSwap, dismissUndo } =
    usePlan(useLocalSearchParams<PlanParams>());
  const { workout } = plan;
  const [finishedId, setFinishedId] = useState<string>();
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);
  const { workouts, add } = useHistory();
  const { saved } = useWeights();
  const { saved: savedReps } = useReps();
  const session = useSession(plan, request, resumed);
  const { startedAt, repsBySet, rest, hold, focus, completedSets, totalSets } = session;
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const isStarted = startedAt !== undefined;
  const nextSet = focus ? (repsBySet[focus.id]?.indexOf(null) ?? -1) : -1;

  const finish = () => {
    const times = session.stop();
    if (!times) return;
    const id = String(times.startedAt);
    add({
      id,
      ...times,
      groups: request.groups,
      exercises: workout.map((exercise) => {
        const sets = repsBySet[exercise.id] ?? [];
        const reps = sets.filter(isDone);
        return {
          id: exercise.id,
          name: exercise.name,
          kg: saved[exercise.id] ?? startingWeight(exercise),
          setsDone: reps.length,
          setsPlanned: sets.length,
          reps,
        };
      }),
    });
    setFinishedId(id);
  };

  const pressFooter = () => {
    if (!isStarted) {
      dismissUndo();
      session.start();
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else if (hold) session.stopHold();
    else if (rest) session.endRest();
    else if (completedSets === totalSets) finish();
    else if (focus && nextSet !== -1) {
      if (focus.unit === 'seconds') session.startHold(focus, nextSet);
      else session.toggleSet(focus, nextSet);
    } else session.open(undefined);
  };

  const footerLabel = footerLabelFor(t, {
    isStarted,
    holdPhase: hold?.phase,
    isResting: rest !== undefined,
    isAllDone: completedSets === totalSets,
    nextSet,
    holdSeconds:
      focus?.unit === 'seconds'
        ? (savedReps[focus.id] ?? prescribe(focus).startingReps)
        : undefined,
  });

  const groupNames = groupsTitle(t, request.groups);

  const record = workouts.find((item) => item.id === finishedId);
  if (record) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerTitle: '', headerBackVisible: false }} />
        <WorkoutSummary record={record} onDone={() => router.dismissTo('/')} />
        <Celebration />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {isStarted && <KeepAwake />}
      {isStarted && (
        <Stack.Screen
          options={{
            headerTitle: () => (
              <WorkoutProgress completed={completedSets} total={totalSets} startedAt={startedAt} />
            ),
          }}
        />
      )}
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {isStarted ? (
          <Text style={styles.group}>{groupNames}</Text>
        ) : (
          <>
            <Text style={styles.title}>{groupNames}</Text>
            <Text style={styles.subtitle}>
              {t.workout.about(workout.length, estimateMinutes(workout, plan.sets))}
            </Text>
          </>
        )}

        {plan.isShort && (
          <Text style={styles.notice}>{t.workout.shortNotice(workout.length)}</Text>
        )}

        {workout.map((exercise, index) => {
          const sets = repsBySet[exercise.id] ?? [];
          const isFocus = exercise === focus;
          const openHowTo = () =>
            router.push({
              pathname: '/exercise/[id]',
              params: { id: exercise.id, sets: String(plan.sets) },
            });
          return (
            <WorkoutCard
              key={`${round}-${exercise.id}`}
              index={index}
              isFocus={isFocus}
              isClipped={isStarted}
              onReveal={(y) =>
                scrollRef.current?.scrollTo({
                  y: index === 0 ? 0 : y - Spacing.md,
                  animated: true,
                })
              }>
              {isFocus && (
                <ActiveExercise
                  exercise={exercise}
                  position={t.of(index + 1, workout.length)}
                  sets={sets}
                  rest={rest?.exerciseId === exercise.id ? rest : undefined}
                  hold={hold?.exerciseId === exercise.id ? hold : undefined}
                  nextExercise={workout.find(
                    (other) => other !== exercise && repsBySet[other.id]?.includes(null),
                  )}
                  onToggleSet={(setIndex) => session.toggleSet(exercise, setIndex)}
                  onChangeReps={(setIndex, reps) => session.changeReps(exercise.id, setIndex, reps)}
                  onRestOver={session.endRest}
                  onHoldOver={session.advanceHold}
                  onHowTo={openHowTo}
                />
              )}
              {isStarted && !isFocus && (
                <ExerciseRow
                  position={index + 1}
                  name={t.exerciseName(exercise)}
                  summary={rowSummary(t, exercise, sets, savedReps[exercise.id], saved[exercise.id])}
                  isComplete={sets.every(isDone)}
                  onPress={() => session.open(exercise.id)}
                />
              )}
              {!isStarted && (
                <PlannedExercise
                  exercise={exercise}
                  position={index + 1}
                  sets={plan.sets}
                  onSwap={() => swap(index)}
                  onHowTo={openHowTo}
                />
              )}
            </WorkoutCard>
          );
        })}

        {!isStarted && (
          <Pressable
            accessibilityRole="button"
            onPress={shuffle}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryLabel}>{t.workout.shuffle}</Text>
          </Pressable>
        )}
        {completedSets > 0 && completedSets < totalSets && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsConfirmingFinish(true)}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryLabel}>{t.workout.finishEarly}</Text>
          </Pressable>
        )}
      </Animated.ScrollView>

      <ConfirmSheet
        visible={isConfirmingFinish}
        title={t.workout.finishEarlyTitle}
        message={t.workout.finishEarlyMessage(completedSets, totalSets)}
        confirmLabel={t.workout.finish}
        cancelLabel={t.workout.keepGoing}
        onConfirm={finish}
        onCancel={() => setIsConfirmingFinish(false)}
      />

      <ScreenFooter>
        <UndoToast toast={undoToast} onUndo={undoSwap} onDismiss={dismissUndo} />
        <PrimaryButton label={footerLabel} onPress={pressFooter} />
      </ScreenFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textDim,
    fontSize: 16,
    marginTop: -Spacing.sm,
  },
  notice: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 21,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  group: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  secondary: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
