import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { RepsRow } from '@/components/reps-row';
import { WeightRow } from '@/components/weight-row';
import { Colors, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { compactLoad } from '@/lib/format';
import { useLanguage } from '@/lib/language';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

type Props = {
  exercise: Exercise;
  index: number;
  currentSet?: { number: number; reps: number; kg?: number };
  reps: number;
  kg?: number;
  onSave: (reps: number, kg?: number) => void;
  onRemove?: () => void;
  onCancel: () => void;
};

export function SetEditor({
  exercise,
  index,
  currentSet,
  reps,
  kg,
  onSave,
  onRemove,
  onCancel,
}: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const [amount, setAmount] = useState(reps);
  const { saved } = useWeights();
  const [weight, setWeight] = useState(kg ?? saved[exercise.id] ?? startingWeight(exercise));
  return (
    <ConfirmSheet
      visible
      title={onRemove ? t.tracking.edit(index + 1) : t.tracking.plan(index + 1)}
      message={t.exerciseName(exercise)}
      confirmLabel={t.tracking.save}
      cancelLabel={t.workout.cancel}
      onConfirm={() => onSave(amount, weight)}
      onCancel={onCancel}>
      <View style={styles.controls}>
        {currentSet && (
          <Text style={[styles.reference, { color: accent }]}>
            {t.tracking.currentSet(currentSet.number)} · {compactLoad(t, currentSet, exercise.unit)}
          </Text>
        )}
        <RepsRow
          exercise={exercise}
          compact
          recorded={{
            setNumber: onRemove ? index + 1 : undefined,
            reps: amount,
            onChange: setAmount,
          }}
        />
        {weight !== undefined && (
          <WeightRow exercise={exercise} compact recorded={{ kg: weight, onChange: setWeight }} />
        )}
        {onRemove && (
          <Pressable accessibilityRole="button" onPress={onRemove} style={styles.remove}>
            <Text style={styles.label}>{t.tracking.remove}</Text>
          </Pressable>
        )}
      </View>
    </ConfirmSheet>
  );
}

const styles = StyleSheet.create({
  controls: { alignSelf: 'center', width: '100%', maxWidth: 340 },
  reference: { ...Typography.caption, marginVertical: Spacing.sm },
  remove: { minHeight: 44, marginTop: Spacing.md, justifyContent: 'center', alignItems: 'center' },
  label: { ...Typography.body, color: Colors.danger },
});
