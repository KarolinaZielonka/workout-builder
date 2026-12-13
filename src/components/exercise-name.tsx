import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/lib/language';

export function ExerciseName({
  name,
  onHowTo,
  active,
}: {
  name: string;
  onHowTo: () => void;
  active?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.exercise.howToLabel(name)}
      onPress={onHowTo}
      style={({ pressed }) => [styles.row, active && styles.center, pressed && styles.pressed]}>
      <Text
        style={[styles.name, active && styles.activeName]}
        numberOfLines={active ? 2 : undefined}
        adjustsFontSizeToFit={active}
        minimumFontScale={0.75}>
        {name}
      </Text>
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
  center: { justifyContent: 'center', minHeight: 64 },
  activeName: { ...Typography.title, fontSize: 26, lineHeight: 30, textAlign: 'center' },
  pressed: {
    opacity: 0.7,
  },
  name: {
    flexShrink: 1,
    color: Colors.text,
    ...Typography.heading,
  },
});
