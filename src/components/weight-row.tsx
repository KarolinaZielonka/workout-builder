import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { RoundButton } from '@/components/round-button';
import { Colors, Spacing } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';
import { dragWeight, startingWeight, stepWeight } from '@/lib/weight-steps';
import { useWeights } from '@/lib/weights';

export function WeightRow({
  exercise,
  compact = false,
  recorded,
}: {
  exercise: Exercise;
  compact?: boolean;
  recorded?: { kg: number; onChange: (kg: number) => void };
}) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const { saved, save } = useWeights();
  const [draggedKg, setDraggedKg] = useState<number | null>(null);
  const start = startingWeight(exercise);
  const savedKg = saved[exercise.id];
  const change = (next: number) => (recorded ? recorded.onChange(next) : save(exercise.id, next));
  const kg = recorded?.kg ?? savedKg ?? start ?? 0;

  const preview = useSharedValue<number | null>(null);
  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      'worklet';
      const next = dragWeight(kg, event.translationX);
      if (preview.get() === next) return;
      preview.set(next);
      scheduleOnRN(setDraggedKg, next);
    },
    onDeactivate: (event) => {
      'worklet';
      const next = dragWeight(kg, event.translationX);
      if (!event.canceled && next !== kg) scheduleOnRN(change, next);
    },
    onFinalize: () => {
      'worklet';
      preview.set(null);
      scheduleOnRN(setDraggedKg, null);
    },
  });

  if (start === undefined) return null;

  const shownKg = draggedKg ?? kg;
  const lower = stepWeight(exercise, kg, -1);
  const higher = stepWeight(exercise, kg, 1);
  const perDumbbell = exercise.equipment === 'dumbbell' ? ` ${t.weight.perDumbbell}` : '';

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View style={styles.row}>
        <View
          style={styles.labelWrap}
          accessible
          accessibilityRole="adjustable"
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) =>
            change(nativeEvent.actionName === 'increment' ? higher : lower)
          }
          accessibilityLabel={t.weight.forExercise(t.exerciseName(exercise))}
          accessibilityValue={{ text: t.weight.value(kg) }}>
          <Text style={styles.label}>{t.weight.label}</Text>
        </View>
        <View style={[styles.controls, compact && styles.compactControls]}>
          <RoundButton
            symbol="−"
            label={t.weight.lowerTo(lower)}
            disabled={lower === kg}
            onPress={() => change(lower)}
          />
          <GestureDetector gesture={pan} touchAction="pan-y">
            <View style={styles.value}>
              <Ionicons name="chevron-back" size={14} color={Colors.textDim} />
              <View style={styles.amount}>
                <Text style={[styles.number, draggedKg !== null && { color: accent }]}>
                  {t.decimal(shownKg)}
                </Text>
                <Text style={styles.unit}>kg</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color={Colors.textDim} />
            </View>
          </GestureDetector>
          <RoundButton
            symbol="+"
            label={t.weight.raiseTo(higher)}
            disabled={higher === kg}
            onPress={() => change(higher)}
          />
        </View>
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
  compact: { marginTop: Spacing.xs, paddingTop: Spacing.xs },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  controls: {
    flexGrow: 1,
    flexBasis: 212,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactControls: { flexBasis: 194 },
  labelWrap: { flexGrow: 1, flexBasis: 68 },
  label: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  value: {
    flexGrow: 1,
    flexBasis: 104,
    flexShrink: 1,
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
    fontSize: 21,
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
