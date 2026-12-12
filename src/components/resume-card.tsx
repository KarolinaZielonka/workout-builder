import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/confirm-sheet';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useActiveSession } from '@/lib/active-session';
import { groupsTitle } from '@/lib/format';
import { useLanguage } from '@/lib/language';

export function ResumeCard() {
  const router = useRouter();
  const { snapshot, clear } = useActiveSession();
  const { t } = useLanguage();
  const { accent } = useAccent();
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);

  if (!snapshot) return null;

  const sets = Object.values(snapshot.repsBySet).flat();
  const done = sets.filter((reps) => reps !== null).length;
  const title = groupsTitle(t, snapshot.request.groups);

  return (
    <View style={[styles.card, { borderColor: accent }]}>
      <Text style={[styles.label, { color: accent }]}>
        {snapshot.pausedAt ? t.tracking.paused : t.resume.inProgress}
      </Text>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.detail}>{t.setsDone(done, sets.length)}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.resume.resumeWorkout(title)}
          onPress={() => router.push({ pathname: '/workout', params: { resume: '1' } })}
          style={({ pressed }) => [
            styles.resume,
            { backgroundColor: accent },
            pressed && styles.pressed,
          ]}>
          <Text style={styles.resumeLabel}>{t.resume.resume}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.resume.discardWorkout(title)}
          onPress={() => setIsConfirmingDiscard(true)}
          style={({ pressed }) => [styles.discard, pressed && styles.pressed]}>
          <Text style={styles.discardLabel}>{t.resume.discard}</Text>
        </Pressable>
      </View>
      <ConfirmSheet
        visible={isConfirmingDiscard}
        title={t.resume.discardTitle}
        message={t.resume.discardMessage(done)}
        confirmLabel={t.resume.discard}
        cancelLabel={t.resume.keep}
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
    backgroundColor: Colors.card,
  },
  label: {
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
