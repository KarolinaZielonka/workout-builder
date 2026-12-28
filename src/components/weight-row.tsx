import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PrimaryButton } from '@/components/primary-button';
import { RoundButton } from '@/components/round-button';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Exercise } from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';
import { dragWeight, parseWeight, startingWeight, stepWeight } from '@/lib/weight-steps';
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
  const [editing, setEditing] = useState(false);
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
  const lower = stepWeight(kg, -1);
  const higher = stepWeight(kg, 1);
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                t.weight.edit + ', ' + t.weight.forExercise(t.exerciseName(exercise))
              }
              accessibilityValue={{ text: t.weight.value(kg) }}
              onPress={() => setEditing(true)}
              style={[styles.value, { borderColor: accent }]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.number, draggedKg !== null && { color: accent }]}>
                {t.decimal(shownKg)}
              </Text>
              <Text style={styles.unit}>{t.weight.unit}</Text>
              <Ionicons name="pencil" size={14} color={accent} />
            </Pressable>
          </GestureDetector>
          <RoundButton
            symbol="+"
            label={t.weight.raiseTo(higher)}
            disabled={higher === kg}
            onPress={() => change(higher)}
          />
        </View>
      </View>
      {editing && (
        <WeightInput
          kg={kg}
          onCancel={() => setEditing(false)}
          onSave={(value) => {
            change(value);
            setEditing(false);
          }}
        />
      )}
      {!compact && (
        <Text style={styles.caption}>
          {savedKg === undefined ? t.weight.suggested : t.weight.saved}
          {perDumbbell}
        </Text>
      )}
    </View>
  );
}

function WeightInput({
  kg,
  onSave,
  onCancel,
}: {
  kg: number;
  onSave: (value: number) => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [draft, setDraft] = useState(() => t.decimal(kg));
  const value = parseWeight(draft);
  const submit = () => {
    if (value !== undefined) onSave(value);
  };

  return (
    <Modal
      transparent
      animationType="fade"
      onShow={() => input.current?.focus()}
      onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.center}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.workout.cancel}
            onPress={onCancel}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.title}>
              {t.weight.edit}
            </Text>
            <TextInput
              ref={input}
              autoFocus={Platform.OS === 'web'}
              selectTextOnFocus
              inputMode="decimal"
              returnKeyType="done"
              accessibilityLabel={t.weight.label + ' ' + t.weight.unit}
              accessibilityHint={t.weight.range}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={submit}
              selectionColor={accent}
              style={[styles.input, { borderColor: value === undefined ? Colors.danger : accent }]}
            />
            <Text style={styles.caption}>{t.weight.range}</Text>
            <PrimaryButton label={t.done} onPress={submit} disabled={value === undefined} />
            <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
              <Text style={styles.cancelText}>{t.workout.cancel}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: Colors.scrim },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.md },
  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    gap: Spacing.md,
    borderRadius: Radius.card,
  },
  title: { ...Typography.heading, color: Colors.text },
  input: {
    alignSelf: 'center',
    width: 156,
    maxWidth: '100%',
    ...Typography.metric,
    color: Colors.text,
    textAlign: 'center',
    backgroundColor: Colors.cardRaised,
    borderRadius: Radius.inset,
    borderWidth: 1,
    padding: Spacing.sm,
    minHeight: 56,
  },
  cancel: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  cancelText: { ...Typography.body, color: Colors.text },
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
    maxWidth: 120,
    paddingHorizontal: Spacing.xs,
    flexShrink: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginHorizontal: Spacing.xs,
    backgroundColor: Colors.cardRaised,
    borderRadius: Radius.inset,
    borderWidth: 1,
  },
  number: {
    flexShrink: 1,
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
