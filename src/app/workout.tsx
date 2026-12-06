import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedRef,
} from 'react-native-reanimated';

import { PrimaryButton } from '@/components/primary-button';
import { RepsRow } from '@/components/reps-row';
import { RestPill } from '@/components/rest-pill';
import { ScreenFooter } from '@/components/screen-footer';
import { SetCircles } from '@/components/set-circles';
import { SwipeToSwap } from '@/components/swipe-to-swap';
import { WeightRow } from '@/components/weight-row';
import { WorkoutProgress } from '@/components/workout-progress';
import { WorkoutSummary } from '@/components/workout-summary';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  EXERCISES,
  type Exercise,
  GROUP_LABEL,
  groupsTitle,
  isGroupId,
  isSelectableEquipment,
} from '@/data/exercises';
import {
  DEFAULT_EXERCISES,
  estimateMinutes,
  generatePlan,
  MAX_EXERCISES,
  MIN_EXERCISES,
  prescribe,
  swapExercise,
  TIME_OPTIONS,
  type WorkoutRequest,
} from '@/lib/generator';
import { confirm } from '@/lib/confirm';
import { useHistory } from '@/lib/history';
import { useReps } from '@/lib/reps';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

const ENTER_MS = 280;
const EXIT_MS = 140;
const STAGGER_MS = 60;

function isDone(reps: number | null): reps is number {
  return reps !== null;
}

function parseRequest(params: {
  groups?: string;
  equipment?: string;
  count?: string;
  minutes?: string;
}): WorkoutRequest {
  const count = Number(params.count);
  const minutes = Number(params.minutes);
  return {
    groups: (params.groups ?? '').split(',').filter(isGroupId),
    equipment: (params.equipment ?? '').split(',').filter(isSelectableEquipment),
    count: Number.isInteger(count)
      ? Math.min(MAX_EXERCISES, Math.max(MIN_EXERCISES, count))
      : DEFAULT_EXERCISES,
    minutes: TIME_OPTIONS.includes(minutes) ? minutes : undefined,
  };
}

export default function WorkoutScreen() {
  const router = useRouter();
  const request = parseRequest(
    useLocalSearchParams<{
      groups?: string;
      equipment?: string;
      count?: string;
      minutes?: string;
    }>(),
  );
  const [plan, setPlan] = useState(() => generatePlan(EXERCISES, request));
  const { workout } = plan;
  const [round, setRound] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const [finishedId, setFinishedId] = useState<string>();
  const { workouts, add } = useHistory();
  const { saved } = useWeights();
  const { saved: savedReps } = useReps();
  const [repsBySet, setRepsBySet] = useState<Record<string, (number | null)[]>>({});
  const [rest, setRest] = useState<{ exerciseId: string; endsAt: number }>();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const isStarted = startedAt !== undefined;
  const totalSets = workout.reduce(
    (total, exercise) => total + prescribe(exercise, plan.sets).sets,
    0,
  );
  const completedSets = Object.values(repsBySet).flat().filter(isDone).length;
  const currentId = workout.find((exercise) => repsBySet[exercise.id]?.includes(null))?.id;

  const start = () => {
    setRepsBySet(
      Object.fromEntries(workout.map((exercise) => [exercise.id, Array(plan.sets).fill(null)])),
    );
    setStartedAt(Date.now());
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const finish = () => {
    if (startedAt === undefined) return;
    const id = String(startedAt);
    add({
      id,
      startedAt,
      finishedAt: Date.now(),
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

  const confirmFinish = () =>
    confirm({
      title: 'Finish early?',
      message: `You have done ${completedSets} of ${totalSets} sets.`,
      confirmLabel: 'Finish',
      onConfirm: finish,
    });

  const toggleSet = (exercise: Exercise, setIndex: number) => {
    const exerciseId = exercise.id;
    const { restSeconds, startingReps } = prescribe(exercise);
    const reps = savedReps[exerciseId] ?? startingReps;
    const sets = repsBySet[exerciseId].map((value, index) =>
      index === setIndex ? (value === null ? reps : null) : value,
    );
    setRepsBySet({ ...repsBySet, [exerciseId]: sets });
    if (sets[setIndex] !== null && sets.includes(null)) {
      setRest({ exerciseId, endsAt: Date.now() + restSeconds * 1000 });
    } else if (rest?.exerciseId === exerciseId) {
      setRest(undefined);
    }
  };

  const swap = (index: number) => {
    const replacement = swapExercise(EXERCISES, workout, index, request.equipment);
    if (!replacement) return false;
    setPlan({
      ...plan,
      workout: workout.map((exercise, position) => (position === index ? replacement : exercise)),
    });
    return true;
  };

  const groupNames = groupsTitle(request.groups);

  const record = workouts.find((item) => item.id === finishedId);
  if (record) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerTitle: '', headerBackVisible: false }} />
        <WorkoutSummary record={record} onDone={() => router.dismissTo('/')} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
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
              {workout.length} {workout.length === 1 ? 'exercise' : 'exercises'} · about{' '}
              {estimateMinutes(workout, plan.sets)} min
            </Text>
          </>
        )}

        {plan.isShort && (
          <Text style={styles.notice}>
            Only {workout.length} matching {workout.length === 1 ? 'exercise' : 'exercises'} for
            this equipment. Add more equipment or another area for a full workout.
          </Text>
        )}

        {workout.map((exercise, index) => {
          const { sets, target, restSeconds } = prescribe(exercise, plan.sets);
          const done = repsBySet[exercise.id] ?? [];
          const isComplete = done.length > 0 && done.every(isDone);
          return (
            <Animated.View
              key={`${round}-${exercise.id}`}
              entering={FadeInDown.duration(ENTER_MS).delay(index * STAGGER_MS)}
              exiting={FadeOut.duration(EXIT_MS)}
              layout={LinearTransition.duration(ENTER_MS)}>
              <SwipeToSwap enabled={!isStarted} onSwap={() => swap(index)}>
                <View style={[styles.card, exercise.id === currentId && styles.cardCurrent]}>
                  <View style={isComplete && styles.dimmed}>
                    <View style={styles.cardHeader}>
                      <Text style={styles.group}>
                        {index + 1} · {GROUP_LABEL[exercise.group]}
                      </Text>
                      {!isStarted && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Swap ${exercise.name} for another exercise`}
                          hitSlop={12}
                          onPress={() => swap(index)}
                          style={({ pressed }) => [styles.swap, pressed && styles.pressed]}>
                          <Text style={styles.swapLabel}>Swap</Text>
                        </Pressable>
                      )}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${exercise.name}, ${sets} sets of ${target}. Open instructions.`}
                      onPress={() =>
                        router.push({
                          pathname: '/exercise/[id]',
                          params: { id: exercise.id, sets: String(sets) },
                        })
                      }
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
                      <RestPill
                        seconds={restSeconds}
                        endsAt={rest?.exerciseId === exercise.id ? rest.endsAt : undefined}
                        onClear={() => setRest(undefined)}
                      />
                      {!isStarted && <Text style={styles.rest}>Tap for how-to</Text>}
                    </View>
                    {isStarted && (
                      <SetCircles
                        exerciseName={exercise.name}
                        reps={done}
                        unit={exercise.unit}
                        onToggle={(setIndex) => toggleSet(exercise, setIndex)}
                      />
                    )}
                    <RepsRow exercise={exercise} />
                    <WeightRow exercise={exercise} compact={isStarted} />
                  </View>
                </View>
              </SwipeToSwap>
            </Animated.View>
          );
        })}

        {!isStarted && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setPlan(generatePlan(EXERCISES, request));
              setRound(round + 1);
            }}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryLabel}>Shuffle all</Text>
          </Pressable>
        )}
      </Animated.ScrollView>

      <ScreenFooter>
        {isStarted ? (
          <PrimaryButton
            label={
              completedSets === 0
                ? 'Tick a set to finish'
                : `Finish workout · ${completedSets} of ${totalSets} sets`
            }
            disabled={completedSets === 0}
            onPress={completedSets < totalSets ? confirmFinish : finish}
          />
        ) : (
          <PrimaryButton label="Start workout" onPress={start} />
        )}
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
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cardCurrent: {
    borderColor: Colors.accent,
  },
  dimmed: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
  cardHeader: {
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
  rest: {
    color: Colors.textDim,
    fontSize: 14,
  },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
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
