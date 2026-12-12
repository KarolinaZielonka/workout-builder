import { useEffect, useEffectEvent } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

const VISIBLE_MS = 3000;

type Props = {
  toast?: { id: number; message: string; undoLabel?: string; duration?: number };
  onUndo: () => void;
  onDismiss: () => void;
};

export function UndoToast({ toast, onUndo, onDismiss }: Props) {
  if (!toast) return null;
  return (
    <Toast
      key={toast.id}
      message={toast.message}
      duration={toast.duration}
      undoLabel={toast.undoLabel}
      onUndo={onUndo}
      onDismiss={onDismiss}
    />
  );
}

function Toast({
  message,
  onUndo,
  onDismiss,
  undoLabel,
  duration = VISIBLE_MS,
}: Omit<Props, 'toast'> & { message: string; undoLabel?: string; duration?: number }) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    const timer = setTimeout(() => dismiss(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOut.duration(140)}
      accessibilityLiveRegion="polite"
      style={styles.toast}>
      <Text style={styles.message} numberOfLines={1}>
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={undoLabel ?? t.workout.undoSwap}
        onPress={onUndo}
        style={({ pressed }) => [styles.undo, pressed && styles.pressed]}>
        <Text style={[styles.undoLabel, { color: accent }]}>{t.workout.undo}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    paddingLeft: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  message: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
  },
  undo: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  undoLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
});
