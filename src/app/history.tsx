import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { UndoToast } from '@/components/undo-toast';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Translations } from '@/i18n/en';
import { durationMinutes, formatDay, formatMonth, groupsTitle } from '@/lib/format';
import { useHistory, type SavedWorkout } from '@/lib/history';
import { useLanguage } from '@/lib/language';

const DELETE_WIDTH = 80;
const SWIPE_START = 20;
const IS_SHEET = Platform.OS !== 'web';
const SURFACE = IS_SHEET ? Colors.card : Colors.background;

function groupByMonth(
  t: Translations,
  workouts: SavedWorkout[],
): { month: string; data: SavedWorkout[] }[] {
  const sections: { month: string; data: SavedWorkout[] }[] = [];
  let monthStart = Infinity;
  for (const workout of workouts) {
    // History is newest first. Only localize the first date in each month.
    if (workout.finishedAt < monthStart) {
      const date = new Date(workout.finishedAt);
      monthStart = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
      sections.push({ month: formatMonth(t, workout.finishedAt), data: [] });
    }
    sections[sections.length - 1].data.push(workout);
  }
  return sections;
}

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [deleted, setDeleted] = useState<SavedWorkout>();
  const { workouts, failed, remove, restore } = useHistory();
  const { t } = useLanguage();
  const [now] = useState(() => Date.now());
  const sections = groupByMonth(t, workouts);
  const deleteWorkout = async (workout: SavedWorkout) => {
    if (await remove(workout.id)) setDeleted(workout);
  };

  return (
    <View style={styles.screen}>
      <SectionList
        nestedScrollEnabled
        style={styles.screen}
        ListHeaderComponent={
          <View style={styles.header}>
            {IS_SHEET && <View style={styles.grabber} />}
            <Text style={styles.title} accessibilityRole="header">
              {t.home.history}
            </Text>
            <Text style={styles.hint}>
              {failed
                ? t.history.failed
                : workouts.length === 0
                  ? t.history.empty
                  : t.history.swipeHint}
            </Text>
          </View>
        }
        sections={sections}
        keyExtractor={(workout) => workout.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={{ height: insets.bottom + Spacing.lg }} />}
        renderSectionHeader={({ section }) => <Text style={styles.month}>{section.month}</Text>}
        renderItem={({ item: workout }) => {
          const name = groupsTitle(t, workout.groups);
          const effort = workout.effort ? ` · ${t.effort[workout.effort - 1]}` : '';
          return (
            <Swipeable
              friction={2}
              rightThreshold={DELETE_WIDTH / 2}
              dragOffsetFromRight={-SWIPE_START}
              overshootRight={false}
              renderRightActions={() => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.history.deleteWorkout(name)}
                  onPress={() => deleteWorkout(workout)}
                  style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
                  <Ionicons name="trash-outline" size={22} color={Colors.text} />
                </Pressable>
              )}>
              <View style={styles.item}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityHint={t.history.rowHint}
                  onPress={() =>
                    router.push({ pathname: '/summary/[id]', params: { id: workout.id } })
                  }
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
                  <Text style={styles.rowName} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text style={styles.rowDetail}>
                    {formatDay(t, workout.finishedAt, now)} · {durationMinutes(workout)} min
                    {effort}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.history.deleteWorkout(name)}
                  style={styles.trash}
                  onPress={() => deleteWorkout(workout)}>
                  <Ionicons name="trash-outline" size={20} color={Colors.textDim} />
                </Pressable>
              </View>
            </Swipeable>
          );
        }}
      />
      {deleted && (
        <View style={{ paddingHorizontal: Spacing.md, paddingBottom: insets.bottom }}>
          <UndoToast
            toast={{
              id: deleted.startedAt,
              message: t.tracking.deleted,
              undoLabel: t.workout.undo,
              duration: 6000,
            }}
            onUndo={async () => {
              if (await restore(deleted)) setDeleted(undefined);
            }}
            onDismiss={() => setDeleted(undefined)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SURFACE,
  },
  header: {
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bodyBorder,
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.text,
    ...Typography.title,
  },
  hint: {
    color: Colors.textDim,
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  month: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SURFACE,
    paddingRight: Spacing.md,
  },
  trash: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row: {
    flex: 1,
    minHeight: 64,
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    backgroundColor: SURFACE,
  },
  rowPressed: {
    backgroundColor: Colors.cardRaised,
  },
  rowName: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  rowDetail: {
    color: Colors.textDim,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  delete: {
    width: DELETE_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.danger,
  },
  pressed: {
    opacity: 0.8,
  },
});
