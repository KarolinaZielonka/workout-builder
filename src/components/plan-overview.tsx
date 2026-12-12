import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { GroupId } from '@/data/exercises';
import { groupsTitle } from '@/lib/format';
import { useAccent } from '@/lib/accent';
import { estimateMinutes, type Plan } from '@/lib/generator';
import { useLanguage } from '@/lib/language';

export function PlanOverview({ plan, groups }: { plan: Plan; groups: GroupId[] }) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const { workout, sets } = plan;
  const title = groupsTitle(t, groups);
  const count = workout.length * sets;
  const areas = [...new Set(workout.map((item) => t.group[item.group]))];
  const equipment = [...new Set(workout.map((item) => t.equipment[item.equipment]))];
  const metrics = [
    { icon: 'barbell-outline', value: workout.length, label: t.exercises(workout.length) },
    { icon: 'layers-outline', value: count, label: t.sets(count) },
    { icon: 'time-outline', value: estimateMinutes(workout, sets), label: t.week.min },
  ] as const;
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.card}>
        <View style={styles.stats}>
          {metrics.map((metric) => (
            <View key={metric.icon} style={styles.stat}>
              <Ionicons name={metric.icon} size={20} color={accent} />
              <Text style={styles.number}>{metric.value}</Text>
              <Text style={styles.caption}>{metric.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.details}>
          <Text style={styles.label}>{t.tracking.equipment}</Text>
          <Text style={styles.body}>{equipment.join(' · ')}</Text>
          {(title === t.fullBody || areas.length < groups.length) && (
            <>
              <Text style={styles.label}>{t.tracking.included}</Text>
              <Text style={styles.body}>{areas.join(' · ')}</Text>
            </>
          )}
        </View>
      </View>
      <Text style={styles.caption}>{t.tracking.swapHint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  title: { ...Typography.title, color: Colors.text },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  stats: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  stat: { flexGrow: 1, flexBasis: 76, alignItems: 'center', gap: Spacing.xs },
  number: { ...Typography.metric, color: Colors.text },
  caption: { ...Typography.caption, color: Colors.textDim, textAlign: 'center' },
  details: { borderTopWidth: 1, borderTopColor: Colors.border, gap: Spacing.xs },
  label: { ...Typography.label, color: Colors.textDim, marginTop: Spacing.md },
  body: { ...Typography.body, color: Colors.text },
});
