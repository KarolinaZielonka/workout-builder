import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { groupsTitle } from '@/data/exercises';
import { useActiveSession } from '@/lib/active-session';

export function ResumeCard() {
  const router = useRouter();
  const { snapshot, clear } = useActiveSession();
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);

  if (!snapshot) return null;

  const sets = Object.values(snapshot.repsBySet).flat();
  const done = sets.filter((reps) => reps !== null).length;
  const title = groupsTitle(snapshot.request.groups);

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Workout in progress</Text>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.detail}>
        {done} of {sets.length} sets done
      </Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Resume ${title} workout`}
          onPress={() => router.push({ pathname: '/workout', params: { resume: '1' } })}
          style={({ pressed }) => [styles.resume, pressed && styles.pressed]}>
          <Text style={styles.resumeLabel}>Resume</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Discard ${title} workout`}
          onPress={() => setIsConfirmingDiscard(true)}
          style={({ pressed }) => [styles.discard, pressed && styles.pressed]}>
          <Text style={styles.discardLabel}>Discard</Text>
        </Pressable>
      </View>
      <ConfirmSheet
        visible={isConfirmingDiscard}
        title="Discard workout?"
        message={`The ${done} sets you have done will not be saved.`}
        confirmLabel="Discard"
        cancelLabel="Keep it"
        onConfirm={() => {
          setIsConfirmingDiscard(false);
          clear();
        }}
        onCancel={() => setIsConfirmingDiscard(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    gap: Spacing.xs,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.accent,
    backgroundColor: Colors.card,
  },
  label: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  detail: {
    color: Colors.textDim,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  resume: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
  },
  resumeLabel: {
    color: Colors.onAccent,
    fontSize: 16,
    fontWeight: '700',
  },
  discard: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  discardLabel: {
    color: Colors.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
