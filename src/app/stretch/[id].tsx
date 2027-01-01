import Ionicons from '@expo/vector-icons/Ionicons';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Countdown } from '@/components/countdown';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenFooter } from '@/components/screen-footer';
import { StretchFigure } from '@/components/stretch-figure';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { formatElapsed } from '@/lib/format';
import { useHistory, type SavedWorkout } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import { routineFor } from '@/lib/stretch-routine';
import { HOLD_SECONDS, READY_SECONDS } from '@/lib/stretching';
import { useStretching } from '@/lib/use-stretching';

export default function StretchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts } = useHistory();
  const { t } = useLanguage();
  const record = workouts.find((workout) => workout.id === id);

  if (!record) {
    return (
      <View style={styles.centered}>
        <Text style={styles.hint}>{t.summary.missing}</Text>
      </View>
    );
  }

  return <StretchRoutine record={record} />;
}

function StretchRoutine({ record }: { record: SavedWorkout }) {
  useKeepAwake();
  const router = useRouter();
  const { t } = useLanguage();
  const { accent } = useAccent();
  const steps = routineFor(record);
  const routine = useStretching(steps.length);
  const { index, phase, endsAt, pausedLeftMs, isFinished, isPaused } = routine;
  const leave = () => router.dismissTo('/');

  if (isFinished) {
    return (
      <View style={styles.screen}>
        <View style={styles.centered}>
          <Ionicons name="checkmark-circle-outline" size={64} color={accent} />
          <Text style={styles.title}>{t.stretch.finished}</Text>
          <Text style={styles.hint}>{t.stretch.finishedHint}</Text>
        </View>
        <ScreenFooter>
          <PrimaryButton label={t.done} onPress={leave} />
        </ScreenFooter>
      </View>
    );
  }

  const { stretch, side } = steps[index];
  const name = t.stretch.names[stretch.id];
  const upNext = steps[index + 1];
  const isHolding = phase === 'hold';
  const unit = isHolding ? t.active.holdUnit : t.active.readyUnit;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.position}>{t.stretch.position(index + 1, steps.length)}</Text>
        <View style={styles.card}>
          <StretchFigure id={stretch.id} label={name} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>{name}</Text>
          {side && <Text style={[styles.side, { color: accent }]}>{t.stretch.sides[side - 1]}</Text>}
          <Text style={styles.cue}>{t.stretch.cues[stretch.id]}</Text>
        </View>
        {pausedLeftMs === undefined ? (
          <Countdown
            key={`${index}-${phase}`}
            seconds={isHolding ? HOLD_SECONDS : READY_SECONDS}
            endsAt={endsAt}
            unit={unit}
          />
        ) : (
          <Text style={[styles.paused, { color: accent }]} accessibilityRole="timer">
            {formatElapsed(Math.ceil(pausedLeftMs / 1000) * 1000)}
          </Text>
        )}
        {upNext && upNext.stretch.id !== stretch.id && (
          <Text style={styles.hint}>
            {t.active.nextExercise(t.stretch.names[upNext.stretch.id])}
          </Text>
        )}
      </ScrollView>

      <ScreenFooter>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPaused ? t.resume.resume : t.tracking.pause}
            style={({ pressed }) => [styles.pause, pressed && styles.pressed]}
            onPress={isPaused ? routine.resume : routine.pause}>
            <Ionicons name={isPaused ? 'play' : 'pause'} size={24} color={Colors.text} />
          </Pressable>
          <View style={styles.primary}>
            <PrimaryButton label={t.stretch.next} onPress={routine.skip} />
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={leave}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
          <Text style={styles.secondaryLabel}>{t.stretch.end}</Text>
        </Pressable>
      </ScreenFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  position: {
    ...Typography.label,
    color: Colors.textDim,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
  },
  text: {
    gap: Spacing.xs,
  },
  title: {
    ...Typography.heading,
    color: Colors.text,
  },
  side: {
    ...Typography.body,
    fontWeight: '700',
  },
  cue: {
    ...Typography.body,
    color: Colors.textDim,
    lineHeight: 22,
  },
  paused: {
    fontSize: 56,
    lineHeight: 66,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  hint: {
    ...Typography.caption,
    color: Colors.textDim,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  primary: { flex: 1 },
  pause: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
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
});
