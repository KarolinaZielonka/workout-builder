import Ionicons from '@expo/vector-icons/Ionicons';
import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActiveExercise } from '@/components/active-exercise';
import { Celebration } from '@/components/celebration';
import { ConfirmSheet } from '@/components/confirm-sheet';
import { PlanOverview } from '@/components/plan-overview';
import { PlannedExercise } from '@/components/planned-exercise';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenFooter } from '@/components/screen-footer';
import { UndoToast } from '@/components/undo-toast';
import { WorkoutCard } from '@/components/workout-card';
import { WorkoutProgress } from '@/components/workout-progress';
import { WorkoutSummary } from '@/components/workout-summary';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Translations } from '@/i18n/en';
import { useAccent } from '@/lib/accent';
import { useActiveSession } from '@/lib/active-session';
import { formatElapsed } from '@/lib/format';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { useFinish } from '@/lib/use-finish';
import { type PlanParams, usePlan } from '@/lib/use-plan';

function KeepAwake() {
  useKeepAwake();
  return null;
}

function primaryAction(
  t: Translations,
  session: ReturnType<typeof useSession>,
  start: () => void,
  finish: () => void,
) {
  const { startedAt, hold, rest, focus, completedSets, totalSets, repsBySet } = session;
  if (startedAt === undefined) return { label: t.workout.start, onPress: start };
  if (hold?.phase === 'ready') return { label: t.workout.cancel, onPress: session.cancelHold };
  if (rest) return { label: t.workout.skipRest, onPress: session.endRest };
  if (completedSets === totalSets) return { label: t.workout.finish, onPress: finish };
  const next = focus ? repsBySet[focus.id].indexOf(null) : -1;
  if (!focus || next === -1) return { label: t.workout.backToNext, onPress: () => session.open() };
  if (focus.unit === 'seconds' && !hold)
    return {
      label: t.workout.startHold(next + 1, session.targetFor(focus, next).reps),
      onPress: () => session.startHold(focus, next),
    };
  return { label: t.workout.doneSet(next + 1), onPress: () => session.completeSet(focus, next) };
}

export default function WorkoutScreen() {
  const { loaded } = useActiveSession();
  return loaded ? <WorkoutContent /> : null;
}

function WorkoutContent() {
  const router = useRouter();
  const { t } = useLanguage();
  const { request, resumed, plan, round, swap, shuffle, undoToast, undoSwap, dismissUndo } =
    usePlan(useLocalSearchParams<PlanParams>());
  const { workout } = plan;
  const { snapshot } = useActiveSession();
  const { accent } = useAccent();
  const [replacing, setReplacing] = useState(false);
  const [noSwap, setNoSwap] = useState(false);
  const session = useSession(plan, request, resumed);
  const { startedAt, focus, completedSets, totalSets } = session;

  const isStarted = startedAt !== undefined;

  const { finish, saving, failed, setFailed, record, isConfirmingFinish, setIsConfirmingFinish } =
    useFinish(session, request.groups, workout);

  const start = () => {
    setReplacing(false);
    dismissUndo();
    session.start();
  };

  const primary = primaryAction(
    t,
    session,
    () => (snapshot ? setReplacing(true) : start()),
    finish,
  );

  if (record) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerTitle: '', headerBackVisible: false }} />
        <WorkoutSummary
          record={record}
          onDone={() => router.dismissTo('/')}
          onStretch={() => router.push({ pathname: '/stretch/[id]', params: { id: record.id } })}
        />
        <Celebration />
      </View>
    );
  }

  if (session.pausedAt !== undefined && startedAt !== undefined) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerTitle: '' }} />
        <View style={styles.paused}>
          <Ionicons name="pause-circle-outline" size={64} color={accent} />
          <Text style={styles.title}>{t.tracking.paused}</Text>
          <Text style={[styles.clock, { color: accent }]}>
            {formatElapsed(session.pausedAt - startedAt - session.pausedMs)}
          </Text>
          <Text style={styles.subtitle}>{t.setsDone(completedSets, totalSets)}</Text>
          <Text style={styles.subtitle}>{t.tracking.pausedHint}</Text>
        </View>
        <ScreenFooter>
          <PrimaryButton label={t.resume.resume} onPress={session.resume} />
        </ScreenFooter>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {isStarted && <KeepAwake />}
      {isStarted && (
        <Stack.Screen
          options={{
            headerTitleAlign: 'center',
            headerTitle: () => (
              <WorkoutProgress
                completed={completedSets}
                total={totalSets}
                startedAt={startedAt + session.pausedMs}
              />
            ),
          }}
        />
      )}
      {isStarted && focus ? (
        <ActiveExercise
          session={session}
          exercise={focus}
          workout={workout}
          onFinishEarly={() => setIsConfirmingFinish(true)}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <PlanOverview plan={plan} groups={request.groups} />
          {plan.isShort && (
            <Text style={styles.notice}>{t.workout.shortNotice(workout.length)}</Text>
          )}
          {workout.map((exercise, index) => (
            <WorkoutCard key={`${round}-${exercise.id}`} index={index}>
              <PlannedExercise
                exercise={exercise}
                position={index + 1}
                sets={plan.sets}
                onHowTo={() =>
                  router.push({
                    pathname: '/exercise/[id]',
                    params: { id: exercise.id, sets: String(plan.sets) },
                  })
                }
                onSwap={() => {
                  const changed = swap(index);
                  setNoSwap(!changed);
                  return changed;
                }}
              />
            </WorkoutCard>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setNoSwap(false);
              shuffle();
            }}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryLabel}>{t.workout.shuffle}</Text>
          </Pressable>
        </ScrollView>
      )}

      <ConfirmSheet
        visible={replacing}
        title={t.tracking.replace}
        message={t.tracking.replaceHint}
        confirmLabel={t.workout.start}
        cancelLabel={t.workout.cancel}
        onConfirm={start}
        onCancel={() => setReplacing(false)}
      />
      <ConfirmSheet
        visible={failed}
        title={t.workout.finish}
        message={t.tracking.failed}
        confirmLabel={t.tracking.retry}
        cancelLabel={t.workout.keepGoing}
        onConfirm={finish}
        onCancel={() => setFailed(false)}
      />
      <ConfirmSheet
        visible={isConfirmingFinish}
        title={t.workout.finishEarlyTitle}
        message={t.workout.finishEarlyMessage(completedSets, totalSets)}
        confirmLabel={t.workout.finish}
        cancelLabel={t.workout.keepGoing}
        onConfirm={finish}
        onCancel={() => setIsConfirmingFinish(false)}
      />

      <WorkoutFooter
        session={session}
        primary={primary}
        plan={plan}
        noSwap={noSwap}
        saving={saving}
        undoToast={undoToast}
        undoSwap={undoSwap}
        dismissUndo={dismissUndo}
      />
    </View>
  );
}

type FooterProps = Pick<
  ReturnType<typeof usePlan>,
  'plan' | 'undoToast' | 'undoSwap' | 'dismissUndo'
> & {
  session: ReturnType<typeof useSession>;
  primary: ReturnType<typeof primaryAction>;
  noSwap: boolean;
  saving: boolean;
};

function WorkoutFooter({
  session,
  primary,
  plan,
  noSwap,
  saving,
  undoToast,
  undoSwap,
  dismissUndo,
}: FooterProps) {
  const { t } = useLanguage();
  const { startedAt } = session;
  const { workout } = plan;
  const isStarted = startedAt !== undefined;
  return (
    <ScreenFooter>
      <UndoToast toast={undoToast} onUndo={undoSwap} onDismiss={dismissUndo} />
      {!isStarted && noSwap && (
        <Text accessibilityLiveRegion="polite" style={styles.feedback}>
          {t.tracking.noSwap}
        </Text>
      )}
      <View style={styles.actions}>
        {isStarted && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.tracking.pause}
            style={styles.pause}
            disabled={saving}
            onPress={session.pause}>
            <Ionicons name="pause" size={24} color={Colors.text} />
          </Pressable>
        )}
        <View style={styles.primary}>
          <PrimaryButton
            disabled={saving || !workout.length}
            label={primary.label}
            onPress={primary.onPress}
          />
        </View>
      </View>
    </ScreenFooter>
  );
}

const styles = StyleSheet.create({
  primary: { flex: 1 },
  actions: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  pause: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedback: {
    ...Typography.caption,
    color: Colors.text,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  paused: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
  },
  clock: { ...Typography.metric, fontSize: 48 },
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
  title: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textDim,
    fontSize: 16,
    textAlign: 'center',
  },
  notice: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 21,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
  },
  pressed: {
    opacity: 0.7,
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
});
