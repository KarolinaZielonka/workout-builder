import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import type { SavedWorkout } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import { useLaunch } from '@/lib/launch';
import { useCountUp } from '@/lib/use-count-up';
import { weekStats, type WeekDay, type WeekStats } from '@/lib/week-stats';

const DOT_SIZE = 28;
const ENTER_MS = 280;
const FILL_MS = 220;
const FILL_DELAY_MS = 150;
const FILL_STAGGER_MS = 40;
const POP_MS = 420;
const POP_DELAY_MS = 350;
const POP_OVERSHOOT = 3;

type Props = {
  workouts: SavedWorkout[];
  now: number;
};

function PopFill({ color }: { color: string }) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const timer = setTimeout(
      () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
      POP_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      entering={ZoomIn.duration(POP_MS)
        .delay(POP_DELAY_MS)
        .easing(Easing.out(Easing.back(POP_OVERSHOOT)))}
      style={[styles.fill, { backgroundColor: color }]}
    />
  );
}

function DayDot({ day, index, pops }: { day: WeekDay; index: number; pops: boolean }) {
  const router = useRouter();
  const { accent } = useAccent();
  const { t } = useLanguage();
  const { workoutId } = day;
  const date = new Date(day.startsAt);

  const content = (
    <>
      <View style={styles.dot}>
        {day.isToday && !workoutId && <View style={[styles.ring, { borderColor: accent }]} />}
        {workoutId &&
          (pops ? (
            <PopFill color={accent} />
          ) : (
            <Animated.View
              entering={ZoomIn.duration(FILL_MS).delay(FILL_DELAY_MS + index * FILL_STAGGER_MS)}
              style={[styles.fill, { backgroundColor: accent }]}
            />
          ))}
      </View>
      <Text style={[styles.letter, day.isToday && styles.letterToday]}>
        {date.toLocaleDateString(t.locale, { weekday: 'narrow' })}
      </Text>
    </>
  );

  if (!workoutId) {
    return (
      <View aria-hidden style={styles.day}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.week.openDay(date.toLocaleDateString(t.locale, { weekday: 'long' }))}
      onPress={() => router.push({ pathname: '/summary/[id]', params: { id: workoutId } })}
      style={({ pressed }) => [styles.day, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

function WeekSection({ stats, poppedDay }: { stats: WeekStats; poppedDay: number | undefined }) {
  const router = useRouter();
  const { t } = useLanguage();
  const shownCount = useCountUp(stats.count);
  const shownMinutes = useCountUp(stats.minutes);

  return (
    <Animated.View entering={FadeInDown.duration(ENTER_MS)} style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.label}>{t.week.title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.home.openHistory}
          hitSlop={12}
          onPress={() => router.push('/history')}
          style={({ pressed }) => [styles.historyButton, pressed && styles.pressed]}>
          <Text style={styles.historyLabel}>{t.home.history}</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.text} />
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text
          style={styles.numbers}
          accessibilityLabel={t.week.summary(stats.count, stats.minutes)}>
          <Text style={styles.number}>{shownCount}</Text> {t.week.workouts(stats.count)}
          {'  ·  '}
          <Text style={styles.number}>{shownMinutes}</Text> {t.week.min}
        </Text>
        <View style={styles.days}>
          {stats.days.map((day, index) => (
            <DayDot
              key={day.startsAt}
              day={day}
              index={index}
              pops={day.startsAt === poppedDay}
            />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

export function WeekStrip({ workouts, now }: Props) {
  const { isRevealed } = useLaunch();
  const isFocused = useIsFocused();
  const [seen, setSeen] = useState(workouts);
  const [poppedDay, setPoppedDay] = useState<number>();
  const stats = weekStats(seen, now);

  if (isFocused && seen !== workouts) {
    const next = weekStats(workouts, now).days;
    const added = next.find((day, index) => day.workoutId && !stats.days[index].workoutId);
    if (seen.length > 0) setPoppedDay(added?.startsAt);
    setSeen(workouts);
  }

  if (seen.length === 0) return null;

  return (
    <View style={!isRevealed && styles.waiting}>
      <WeekSection
        key={isRevealed ? 'revealed' : 'waiting'}
        stats={stats}
        poppedDay={poppedDay}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  waiting: {
    opacity: 0,
  },
  section: {
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginLeft: Spacing.xs,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 36,
    paddingLeft: Spacing.md,
    paddingRight: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  historyLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  numbers: {
    color: Colors.textDim,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    marginLeft: Spacing.sm,
  },
  number: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  days: {
    flexDirection: 'row',
  },
  day: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: Radius.pill,
    borderWidth: 2,
  },
  fill: {
    ...StyleSheet.absoluteFill,
    borderRadius: Radius.pill,
  },
  letter: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
  },
  letterToday: {
    color: Colors.text,
  },
});
