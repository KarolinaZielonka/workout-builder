import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EFFORT_LABELS } from '@/constants/effort';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { GROUP_LABEL } from '@/data/exercises';
import { durationMinutes, formatDay } from '@/lib/format';
import { useHistory, type SavedWorkout } from '@/lib/history';

const DELETE_WIDTH = 80;
const IS_SHEET = Platform.OS !== 'web';
const SURFACE = IS_SHEET ? Colors.card : Colors.background;

function monthLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function groupByMonth(workouts: SavedWorkout[]): { month: string; data: SavedWorkout[] }[] {
  const sections: { month: string; data: SavedWorkout[] }[] = [];
  for (const workout of workouts) {
    const month = monthLabel(workout.finishedAt);
    const last = sections.at(-1);
    if (last?.month === month) last.data.push(workout);
    else sections.push({ month, data: [workout] });
  }
  return sections;
}

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { workouts, remove } = useHistory();
  const [now] = useState(() => Date.now());
  const sections = groupByMonth(workouts);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        {IS_SHEET && <View style={styles.grabber} />}
        <Text style={styles.title} accessibilityRole="header">
          History
        </Text>
        <Text style={styles.hint}>
          {workouts.length === 0 ? 'No workouts yet.' : 'Swipe a workout left to delete it.'}
        </Text>
      </View>

      <SectionList
        nestedScrollEnabled
        sections={sections}
        keyExtractor={(workout) => workout.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={{ height: insets.bottom + Spacing.lg }} />}
        renderSectionHeader={({ section }) => <Text style={styles.month}>{section.month}</Text>}
        renderItem={({ item: workout }) => {
          const name = workout.groups.map((group) => GROUP_LABEL[group]).join(' · ');
          const effort = workout.effort ? ` · ${EFFORT_LABELS[workout.effort - 1]}` : '';
          return (
            <Swipeable
              friction={2}
              rightThreshold={DELETE_WIDTH / 2}
              overshootRight={false}
              renderRightActions={() => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${name} workout`}
                  onPress={() => remove(workout.id)}
                  style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
                  <Ionicons name="trash-outline" size={22} color={Colors.text} />
                </Pressable>
              )}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Opens the workout summary. Swipe left to delete."
                onPress={() => router.push({ pathname: '/summary/[id]', params: { id: workout.id } })}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {name}
                </Text>
                <Text style={styles.rowDetail}>
                  {formatDay(workout.finishedAt, now)} · {durationMinutes(workout)} min
                  {effort}
                </Text>
              </Pressable>
            </Swipeable>
          );
        }}
      />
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
    fontSize: 28,
    fontWeight: '700',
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
  row: {
    minHeight: 64,
    justifyContent: 'center',
    gap: 2,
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
