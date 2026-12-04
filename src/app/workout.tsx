import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  EXERCISES,
  GROUP_LABEL,
  isEquipmentMode,
  isGroupId,
  type EquipmentMode,
} from '@/data/exercises';
import {
  estimateMinutes,
  generateWorkout,
  prescribe,
  swapExercise,
  type WorkoutRequest,
} from '@/lib/generator';

function parseRequest(params: {
  groups?: string;
  equipment?: string;
  count?: string;
}): WorkoutRequest {
  const equipment: EquipmentMode = isEquipmentMode(params.equipment) ? params.equipment : 'gym';
  return {
    groups: (params.groups ?? '').split(',').filter(isGroupId),
    equipment,
    count: params.count === '3' ? 3 : 4,
  };
}

export default function WorkoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const request = parseRequest(
    useLocalSearchParams<{ groups?: string; equipment?: string; count?: string }>(),
  );
  const [workout, setWorkout] = useState(() => generateWorkout(EXERCISES, request));

  const swap = (index: number) => {
    const replacement = swapExercise(EXERCISES, workout, index, request.equipment);
    if (!replacement) return;
    setWorkout(workout.map((exercise, position) => (position === index ? replacement : exercise)));
  };

  const groupNames = request.groups.map((group) => GROUP_LABEL[group]).join(' · ');
  const isShort = workout.length < request.count;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{groupNames}</Text>
        <Text style={styles.subtitle}>
          {workout.length} exercises · about {estimateMinutes(workout)} min
        </Text>

        {isShort && (
          <Text style={styles.notice}>
            Only {workout.length} matching {workout.length === 1 ? 'exercise' : 'exercises'} for
            this equipment. Add dumbbells or another area for a full workout.
          </Text>
        )}

        {workout.map((exercise, index) => {
          const { sets, target, restSeconds } = prescribe(exercise);
          return (
            <View key={exercise.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.group}>
                  {index + 1} · {GROUP_LABEL[exercise.group]}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Swap ${exercise.name} for another exercise`}
                  hitSlop={12}
                  onPress={() => swap(index)}
                  style={({ pressed }) => [styles.swap, pressed && styles.pressed]}>
                  <Text style={styles.swapLabel}>Swap</Text>
                </Pressable>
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
                <Text style={styles.rest}>Rest {restSeconds} s · Tap for how-to</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <PrimaryButton
          label="Shuffle all"
          onPress={() => setWorkout(generateWorkout(EXERCISES, request))}
        />
      </View>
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
    paddingBottom: Spacing.lg,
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
    marginTop: Spacing.xs,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
  },
});
