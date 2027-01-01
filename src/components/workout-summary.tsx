import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Slug } from 'react-native-body-highlighter';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { BodyMap } from '@/components/body-map';
import { EffortRating } from '@/components/effort-rating';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenFooter } from '@/components/screen-footer';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { useFigure } from '@/lib/figure';
import {
  durationMinutes,
  formatDay,
  formatElapsed,
  formatPerformance,
  groupsTitle,
} from '@/lib/format';
import { useHistory, type SavedWorkout } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import { routineFor } from '@/lib/stretch-routine';
import { routineMinutes } from '@/lib/stretching';
import { useCountUp } from '@/lib/use-count-up';

type Props = {
  record: SavedWorkout;
  onDone: () => void;
  onStretch?: () => void;
  animate?: boolean;
};

const MUSCLE_FADE_MS = 500;
const MUSCLE_DELAY_MS = 300;
const ROW_MS = 280;
const ROW_STAGGER_MS = 70;
const ROWS_DELAY_MS = 450;

export function WorkoutSummary({ record, onDone, onStretch, animate = true }: Props) {
  const { figure } = useFigure();
  const { t } = useLanguage();
  const { setEffort } = useHistory();
  const [now] = useState(() => Date.now());

  const rows = record.exercises;
  const trained = rows
    .filter((row) => row.setsDone > 0)
    .map((row) => getExercise(row.id))
    .filter((exercise) => exercise !== undefined);
  const primarySlugs = new Set<Slug>(trained.flatMap((exercise) => exercise.primary));
  const primary = [...primarySlugs];
  const secondary = [...new Set<Slug>(trained.flatMap((exercise) => exercise.secondary))].filter(
    (slug) => !primarySlugs.has(slug),
  );

  const title = groupsTitle(t, record.groups);
  const minutes = durationMinutes(record);
  const setsDone = rows.reduce((total, row) => total + row.setsDone, 0);
  const setsPlanned = rows.reduce((total, row) => total + row.setsPlanned, 0);
  const shownMinutes = useCountUp(minutes, animate);
  const shownSets = useCountUp(setsDone, animate);
  const stretchSteps = onStretch ? routineFor(record) : [];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{animate ? t.summary.finished : title}</Text>
        <Text style={styles.subtitle}>
          {animate ? title : formatDay(t, record.finishedAt, now)}
        </Text>

        {!!record.pausedMs && (
          <Text style={styles.subtitle}>
            {t.workout.time} · {formatElapsed(record.finishedAt - record.startedAt)}
          </Text>
        )}
        <View style={styles.stats}>
          <View style={styles.stat} accessibilityLabel={`${minutes} ${t.minutes(minutes)}`}>
            <Text style={styles.big}>{shownMinutes}</Text>
            <Text style={styles.statLabel}>
              {record.pausedMs ? t.tracking.savedTime + ' · ' + t.week.min : t.minutes(minutes)}
            </Text>
          </View>
          <View style={styles.stat} accessibilityLabel={t.setsDone(setsDone, setsPlanned)}>
            <Text style={styles.big}>
              {shownSets}
              <Text style={styles.of}> {t.ofTotal(setsPlanned)}</Text>
            </Text>
            <Text style={styles.statLabel}>{t.summary.setsDoneLabel}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View>
            {animate && <BodyMap primary={[]} figure={figure} maxScale={0.7} />}
            <Animated.View
              entering={
                animate ? FadeIn.duration(MUSCLE_FADE_MS).delay(MUSCLE_DELAY_MS) : undefined
              }
              style={animate && StyleSheet.absoluteFill}>
              <BodyMap primary={primary} secondary={secondary} figure={figure} maxScale={0.7} />
            </Animated.View>
          </View>
        </View>

        <View style={styles.card}>
          <EffortRating value={record.effort} onChange={(effort) => setEffort(record.id, effort)} />
        </View>

        <View style={styles.card}>
          {rows.map((row, index) => {
            const { id, name, setsPlanned: planned, setsDone: done } = row;
            const skipped = done === 0;
            const detail =
              formatPerformance(t, row, getExercise(id)?.unit ?? 'reps') +
              (row.reps && done < planned ? ' · ' + t.setsOf(done, planned) : '');
            return (
              <Animated.View
                key={id}
                entering={
                  animate
                    ? FadeInDown.duration(ROW_MS).delay(ROWS_DELAY_MS + index * ROW_STAGGER_MS)
                    : undefined
                }>
                <View style={[styles.row, skipped && styles.rowSkipped]}>
                  <Text style={styles.rowName}>{t.exerciseName({ id, name })}</Text>
                  <Text style={styles.rowDetail}>{skipped ? t.summary.skipped : detail}</Text>
                </View>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>

      <ScreenFooter>
        {onStretch && stretchSteps.length > 0 ? (
          <>
            <PrimaryButton
              label={t.stretch.start(routineMinutes(stretchSteps))}
              onPress={onStretch}
            />
            <Pressable
              accessibilityRole="button"
              onPress={onDone}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
              <Text style={styles.secondaryLabel}>{t.stretch.skipToDone}</Text>
            </Pressable>
          </>
        ) : (
          <PrimaryButton label={t.done} onPress={onDone} />
        )}
      </ScreenFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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
  stats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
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
    gap: Spacing.xs,
  },
  rowSkipped: {
    opacity: 0.4,
  },
  rowName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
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
  pressed: {
    opacity: 0.7,
  },
  rowDetail: {
    color: Colors.textDim,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
});
