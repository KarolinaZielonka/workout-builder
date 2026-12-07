import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

export function ExerciseName({ name, onHowTo }: { name: string; onHowTo: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. How to do it.`}
      onPress={onHowTo}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Text style={styles.name}>{name}</Text>
      <Ionicons name="information-circle-outline" size={22} color={Colors.textDim} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    flexShrink: 1,
    color: Colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
});
