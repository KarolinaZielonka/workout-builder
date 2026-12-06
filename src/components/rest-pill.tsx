import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

export function RestPill({ seconds }: { seconds: number }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.label}>Rest</Text>
      <Text style={styles.value}>{seconds} s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  label: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
