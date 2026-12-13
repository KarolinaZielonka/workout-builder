import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { ExerciseRow } from '@/components/exercise-row';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { compactLoad, formatSets } from '@/lib/format';
import { useLanguage } from '@/lib/language';
import type { useSession } from '@/lib/session';

type Props = {
  workout: Exercise[];
  next?: Exercise;
  session: ReturnType<typeof useSession>;
  onFinishEarly: () => void;
};

export function WorkoutOverview({ workout, next, session, onFinishEarly }: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const [visible, setVisible] = useState(false);
  const { completedSets, totalSets, repsBySet, targetFor, hold } = session;
  const canFinish = completedSets > 0 && completedSets < totalSets && !hold;

  const nextIndex = next ? repsBySet[next.id].indexOf(null) : -1;
  const upcoming = next && targetFor(next, nextIndex);
  const current = session.focus;
  const rows = current ? [current, ...workout.filter((item) => item !== current)] : workout;
  const summary = (exercise: Exercise) => {
    const sets = repsBySet[exercise.id];
    const index = sets.indexOf(null);
    if (index < 0)
      return formatSets(
        sets.filter((v) => v !== null),
        exercise.unit,
      );
    const load = compactLoad(t, targetFor(exercise, index), exercise.unit);
    return `${t.active.setOf(index + 1, sets.length)} · ${load}`;
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          next
            ? t.tracking.overview + ', ' + t.active.nextExercise(t.exerciseName(next))
            : t.tracking.overview
        }
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.preview, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <Text style={styles.label} numberOfLines={1}>
            {next && upcoming
              ? t.tracking.upNext + ' · ' + compactLoad(t, upcoming, next.unit)
              : t.tracking.overview}
          </Text>
          <Text style={styles.name} numberOfLines={1}>
            {next ? t.exerciseName(next) : t.setsDone(completedSets, totalSets)}
          </Text>
        </View>
        <Ionicons name="chevron-up" size={20} color={accent} />
      </Pressable>
      {visible && (
        <ConfirmSheet
          visible
          title={t.tracking.overview}
          message={t.setsDone(completedSets, totalSets)}
          cancelLabel={t.tracking.close}
          onCancel={() => setVisible(false)}>
          <View style={styles.list}>
            {rows.map((item) => (
              <ExerciseRow
                key={item.id}
                position={workout.indexOf(item) + 1}
                name={t.exerciseName(item)}
                summary={summary(item)}
                isComplete={!repsBySet[item.id].includes(null)}
                isCurrent={item === current}
                disabled={!!hold}
                onPress={() => {
                  session.open(item.id);
                  setVisible(false);
                }}
              />
            ))}
            {canFinish && (
              <Pressable
                accessibilityRole="button"
                style={styles.finish}
                onPress={() => {
                  setVisible(false);
                  onFinishEarly();
                }}>
                <Text style={styles.name}>{t.workout.finishEarly}</Text>
              </Pressable>
            )}
          </View>
        </ConfirmSheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  preview: {
    marginHorizontal: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 64,
    gap: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.inset,
  },
  copy: { flex: 1, gap: Spacing.xs },
  label: { ...Typography.label, color: Colors.textDim },
  name: { ...Typography.body, color: Colors.text },
  pressed: { opacity: 0.7 },
  list: { marginTop: Spacing.md, gap: Spacing.xs },
  finish: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});
