import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedRef,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { SetCircles } from '@/components/set-circles';
import { WeightRow } from '@/components/weight-row';
import { WorkoutProgress } from '@/components/workout-progress';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  EXERCISES,
  GROUP_LABEL,
  isGroupId,
  isSelectableEquipment,
} from '@/data/exercises';
import {
  DEFAULT_EXERCISES,
  estimateMinutes,
  generateWorkout,
  MAX_EXERCISES,
  MIN_EXERCISES,
  prescribe,
  swapExercise,
  type WorkoutRequest,
} from '@/lib/generator';
import { useRevealAtEnd } from '@/lib/use-reveal-at-end';

const ENTER_MS = 280;
const EXIT_MS = 140;
const STAGGER_MS = 60;

function parseRequest(params: {
  groups?: string;
  equipment?: string;
  count?: string;
}): WorkoutRequest {
  const count = Number(params.count);
  return {
    groups: (params.groups ?? '').split(',').filter(isGroupId),
    equipment: (params.equipment ?? '').split(',').filter(isSelectableEquipment),
    count: Number.isInteger(count)
      ? Math.min(MAX_EXERCISES, Math.max(MIN_EXERCISES, count))
      : DEFAULT_EXERCISES,
  };
}

export default function WorkoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const request = parseRequest(
    useLocalSearchParams<{ groups?: string; equipment?: string; count?: string }>(),
  );
  const [workout, setWorkout] = useState(() => generateWorkout(EXERCISES, request));
  const [round, setRound] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const [finishedAt, setFinishedAt] = useState<number>();
  const [doneSets, setDoneSets] = useState<Record<string, boolean[]>>({});
  const { revealStyle, scrollProps } = useRevealAtEnd();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const isStarted = startedAt !== undefined;
  const totalSets = workout.reduce((total, exercise) => total + prescribe(exercise).sets, 0);
  const completedSets = Object.values(doneSets).flat().filter(Boolean).length;
  const currentId = workout.find((exercise) => doneSets[exercise.id]?.includes(false))?.id;

  const start = () => {
    setDoneSets(
      Object.fromEntries(
        workout.map((exercise) => [exercise.id, Array(prescribe(exercise).sets).fill(false)]),
      ),
    );
    setStartedAt(Date.now());
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const toggleSet = (exerciseId: string, setIndex: number) =>
    setDoneSets((current) => ({
      ...current,
      [exerciseId]: current[exerciseId].map((isDone, index) =>
        index === setIndex ? !isDone : isDone,
      ),
    }));

  const swap = (index: number) => {
    const replacement = swapExercise(EXERCISES, workout, index, request.equipment);
    if (!replacement) return;
    setWorkout(workout.map((exercise, position) => (position === index ? replacement : exercise)));
  };

  const groupNames = request.groups.map((group) => GROUP_LABEL[group]).join(' · ');
  const isShort = workout.length < request.count;

  if (isStarted && finishedAt !== undefined) {
    const minutes = Math.max(1, Math.round((finishedAt - startedAt) / 60000));
    return (
      <View style={[styles.screen, styles.finished, { paddingBottom: insets.bottom + Spacing.md }]}>
        <Stack.Screen options={{ headerTitle: '', headerBackVisible: false }} />
        <View style={styles.finishedBody}>
          <Text style={styles.title}>Workout finished</Text>
          <Text style={styles.subtitle}>{groupNames}</Text>
          <View style={styles.finishedStats}>
            <View style={styles.finishedStat}>
              <Text style={styles.big}>
                {completedSets}
                <Text style={styles.unit}> of {totalSets}</Text>
              </Text>
              <Text style={styles.rest}>sets done</Text>
            </View>
            <View style={styles.finishedStat}>
              <Text style={styles.big}>{minutes}</Text>
              <Text style={styles.rest}>{minutes === 1 ? 'minute' : 'minutes'}</Text>
            </View>
          </View>
        </View>
        <PrimaryButton
          label="Done"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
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
        {...scrollProps}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.lg }]}
        showsVerticalScrollIndicator={false}>
        {isStarted ? (
          <Text style={styles.group}>{groupNames}</Text>
        ) : (
          <>
            <Text style={styles.title}>{groupNames}</Text>
            <Text style={styles.subtitle}>
              {workout.length} {workout.length === 1 ? 'exercise' : 'exercises'} · about{' '}
              {estimateMinutes(workout)} min
            </Text>
          </>
        )}

        {isShort && (
          <Text style={styles.notice}>
            Only {workout.length} matching {workout.length === 1 ? 'exercise' : 'exercises'} for
            this equipment. Add more equipment or another area for a full workout.
          </Text>
        )}

        {workout.map((exercise, index) => {
          const { sets, target, restSeconds } = prescribe(exercise);
          const done = doneSets[exercise.id] ?? [];
          const isComplete = done.length > 0 && done.every(Boolean);
          return (
            <Animated.View
              key={`${round}-${exercise.id}`}
              entering={FadeInDown.duration(ENTER_MS).delay(index * STAGGER_MS)}
              exiting={FadeOut.duration(EXIT_MS)}
              layout={LinearTransition.duration(ENTER_MS)}
              style={[styles.card, exercise.id === currentId && styles.cardCurrent]}>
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
                    router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })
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
                  <View style={styles.restRow}>
                    <View style={styles.restPill}>
                      <Text style={styles.restLabel}>Rest</Text>
                      <Text style={styles.restValue}>{restSeconds} s</Text>
                    </View>
                    {!isStarted && <Text style={styles.rest}>Tap for how-to</Text>}
                  </View>
                </Pressable>
                {isStarted && (
                  <SetCircles
                    exerciseName={exercise.name}
                    done={done}
                    onToggle={(setIndex) => toggleSet(exercise.id, setIndex)}
                  />
                )}
                <WeightRow exercise={exercise} compact={isStarted} />
              </View>
            </Animated.View>
          );
        })}

        <Animated.View style={[styles.actions, revealStyle]}>
          {isStarted ? (
            <PrimaryButton
              label={
                completedSets === 0
                  ? 'Tick a set to finish'
                  : `Finish workout · ${completedSets} of ${totalSets} sets`
              }
              disabled={completedSets === 0}
              onPress={() => setFinishedAt(Date.now())}
            />
          ) : (
            <>
              <PrimaryButton label="Start workout" onPress={start} />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setWorkout(generateWorkout(EXERCISES, request));
                  setRound(round + 1);
                }}
                style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
                <Text style={styles.secondaryLabel}>Shuffle all</Text>
              </Pressable>
            </>
          )}
        </Animated.View>
      </Animated.ScrollView>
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
  restPill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  restLabel: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '600',
  },
  restValue: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  actions: {
    gap: Spacing.sm,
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
  finished: {
    paddingHorizontal: Spacing.md,
  },
  finishedBody: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  finishedStats: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  finishedStat: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
});
