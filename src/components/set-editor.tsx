import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { RepsRow } from '@/components/reps-row';
import { WeightRow } from '@/components/weight-row';
import { Colors, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useLanguage } from '@/lib/language';
import { startingWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

type Props = {
  exercise: Exercise;
  index: number;
  reps: number;
  kg?: number;
  onSave: (reps: number, kg?: number) => void;
  onRemove: () => void;
  onCancel: () => void;
};

export function SetEditor({ exercise, index, reps, kg, onSave, onRemove, onCancel }: Props) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState(reps);
  const { saved } = useWeights();
  const [weight, setWeight] = useState(kg ?? saved[exercise.id] ?? startingWeight(exercise));
  return (
    <ConfirmSheet
      visible
      title={t.tracking.edit(index + 1)}
      message={t.exerciseName(exercise)}
      confirmLabel={t.tracking.save}
      cancelLabel={t.workout.cancel}
      onConfirm={() => onSave(amount, weight)}
      onCancel={onCancel}>
      <GestureHandlerRootView style={styles.controls}>
        <RepsRow
          exercise={exercise}
          compact
          recorded={{ setNumber: index + 1, reps: amount, onChange: setAmount }}
        />
        {weight !== undefined && (
          <WeightRow exercise={exercise} compact recorded={{ kg: weight, onChange: setWeight }} />
        )}
        <Pressable accessibilityRole="button" onPress={onRemove} style={styles.remove}>
          <Text style={styles.label}>{t.tracking.remove}</Text>
        </Pressable>
      </GestureHandlerRootView>
    </ConfirmSheet>
  );
}

const styles = StyleSheet.create({
  controls: { flexGrow: 0 },
  remove: { minHeight: 44, marginTop: Spacing.md, justifyContent: 'center', alignItems: 'center' },
  label: { ...Typography.body, color: Colors.danger },
});
