import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Slug } from 'react-native-body-highlighter';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body-map';
import { EffortRating } from '@/components/effort-rating';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useFigure } from '@/lib/figure';
import { useCountUp } from '@/lib/use-count-up';
import { startingWeight, useWeights } from '@/lib/weights';

type Props = {
  title: string;
  workout: Exercise[];
  doneSets: Record<string, boolean[]>;
  durationMs: number;
  onDone: () => void;
};

const MUSCLE_FADE_MS = 500;
const MUSCLE_DELAY_MS = 300;
const ROW_MS = 280;
const ROW_STAGGER_MS = 70;
const ROWS_DELAY_MS = 450;

export function WorkoutSummary({ title, workout, doneSets, durationMs, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { figure } = useFigure();
  const { saved } = useWeights();
  const [effort, setEffort] = useState<number>();

  const rows = workout.map((exercise) => {
    const sets = doneSets[exercise.id] ?? [];
    return {
      exercise,
      planned: sets.length,
      done: sets.filter(Boolean).length,
      kg: saved[exercise.id] ?? startingWeight(exercise),
    };
  });
  const trained = rows.filter((row) => row.done > 0).map((row) => row.exercise);
  const primary = [...new Set(trained.flatMap((exercise) => exercise.primary))];
  const secondary = [...new Set(trained.flatMap((exercise) => exercise.secondary))].filter(
    (slug: Slug) => !primary.includes(slug),
  );

  const minutes = Math.max(1, Math.round(durationMs / 60000));
  const setsDone = rows.reduce((total, row) => total + row.done, 0);
  const setsPlanned = rows.reduce((total, row) => total + row.planned, 0);
  const shownMinutes = useCountUp(minutes);
  const shownSets = useCountUp(setsDone);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.lg }]}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Workout finished</Text>
      <Text style={styles.subtitle}>{title}</Text>

      <View style={styles.stats}>
        <View style={styles.stat} accessibilityLabel={`${minutes} minutes`}>
          <Text style={styles.big}>{shownMinutes}</Text>
          <Text style={styles.statLabel}>{minutes === 1 ? 'minute' : 'minutes'}</Text>
        </View>
        <View style={styles.stat} accessibilityLabel={`${setsDone} of ${setsPlanned} sets done`}>
          <Text style={styles.big}>
            {shownSets}
            <Text style={styles.of}> of {setsPlanned}</Text>
          </Text>
          <Text style={styles.statLabel}>sets done</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View>
          <BodyMap primary={[]} figure={figure} maxScale={0.7} />
          <Animated.View
            entering={FadeIn.duration(MUSCLE_FADE_MS).delay(MUSCLE_DELAY_MS)}
            style={StyleSheet.absoluteFill}>
            <BodyMap primary={primary} secondary={secondary} figure={figure} maxScale={0.7} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.card}>
        <EffortRating value={effort} onChange={setEffort} />
      </View>

      <View style={styles.card}>
        {rows.map(({ exercise, planned, done, kg }, index) => {
          const skipped = done === 0;
          return (
            <Animated.View
              key={exercise.id}
              entering={FadeInDown.duration(ROW_MS).delay(ROWS_DELAY_MS + index * ROW_STAGGER_MS)}>
              <View style={[styles.row, skipped && styles.rowSkipped]}>
                <Text style={styles.rowName}>{exercise.name}</Text>
                <Text style={styles.rowDetail}>
                  {skipped
                    ? 'Skipped'
                    : `${kg === undefined ? '' : `${kg} kg · `}${done} of ${planned}`}
                </Text>
              </View>
            </Animated.View>
          );
        })}
      </View>

      <PrimaryButton label="Done" onPress={onDone} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  stats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
  big: {
    color: Colors.text,
    fontSize: 40,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  of: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    color: Colors.textDim,
    fontSize: 14,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  rowSkipped: {
    opacity: 0.4,
  },
  rowName: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  rowDetail: {
    color: Colors.textDim,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
});
