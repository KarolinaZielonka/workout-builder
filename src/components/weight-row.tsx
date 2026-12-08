import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { RoundButton } from '@/components/round-button';
import { Colors, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';
import { dragWeight, startingWeight, stepWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

export function WeightRow({ exercise, compact = false }: { exercise: Exercise; compact?: boolean }) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const { saved, save } = useWeights();
  const [draggedKg, setDraggedKg] = useState<number | null>(null);
  const start = startingWeight(exercise);
  const savedKg = saved[exercise.id];
  const kg = savedKg ?? start ?? 0;

  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onUpdate: (event) => setDraggedKg(dragWeight(kg, event.translationX)),
    onDeactivate: (event) => {
      const next = dragWeight(kg, event.translationX);
      if (next !== kg) save(exercise.id, next);
    },
    onFinalize: () => setDraggedKg(null),
  });

  if (start === undefined) return null;

  const shownKg = draggedKg ?? kg;
  const lower = stepWeight(exercise, kg, -1);
  const higher = stepWeight(exercise, kg, 1);
  const perDumbbell = exercise.equipment === 'dumbbell' ? ` ${t.weight.perDumbbell}` : '';

  return (
    <View style={styles.container}>
      <View
        style={styles.row}
        accessibilityRole="adjustable"
        accessibilityLabel={t.weight.forExercise(t.exerciseName(exercise))}
        accessibilityValue={{ text: t.weight.value(kg) }}>
        <Text style={styles.label}>{t.weight.label}</Text>
        <RoundButton
          symbol="−"
          label={t.weight.lowerTo(lower)}
          disabled={lower === kg}
          onPress={() => save(exercise.id, lower)}
        />
        <GestureDetector gesture={pan} touchAction="pan-y">
          <View style={styles.value}>
            <Ionicons name="chevron-back" size={18} color={Colors.textDim} />
            <View style={styles.amount}>
              <Text style={[styles.number, draggedKg !== null && { color: accent }]}>
                {t.decimal(shownKg)}
              </Text>
              <Text style={styles.unit}>kg</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textDim} />
          </View>
        </GestureDetector>
        <RoundButton
          symbol="+"
          label={t.weight.raiseTo(higher)}
          disabled={higher === kg}
          onPress={() => save(exercise.id, higher)}
        />
      </View>
      {!compact && (
        <Text style={styles.caption}>
          {savedKg === undefined ? t.weight.suggested : t.weight.saved}
          {perDumbbell}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    flex: 1,
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  value: {
    width: 148,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  amount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  number: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  caption: {
    color: Colors.textDim,
    fontSize: 13,
  },
});
