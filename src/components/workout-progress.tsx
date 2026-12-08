import { StyleSheet, Text, View } from 'react-native';

import { ElapsedTimer } from '@/components/elapsed-timer';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Props = {
  completed: number;
  total: number;
  startedAt: number;
};

export function WorkoutProgress({ completed, total, startedAt }: Props) {
  const { t } = useLanguage();
  const { accent } = useAccent();
  const fraction = total === 0 ? 0 : completed / total;

  return (
    <View style={styles.row}>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: completed }}>
        <View style={[styles.fill, { backgroundColor: accent, width: `${fraction * 100}%` }]} />
      </View>
      <Text style={styles.count}>{t.of(completed, total)}</Text>
      <Text style={styles.separator}>·</Text>
      <ElapsedTimer startedAt={startedAt} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  track: {
    width: 110,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  count: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  separator: {
    color: Colors.textDim,
    fontSize: 15,
  },
});
