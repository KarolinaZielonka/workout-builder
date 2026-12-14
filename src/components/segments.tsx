import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';

type Props<T extends string> = {
  variant?: 'accent' | 'neutral' | 'muted';
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segments<T extends string>({
  label, options, value, onChange, variant = 'accent',
}: Props<T>) {
  const { accent } = useAccent();

  const neutral = variant === 'neutral';
  const selectedColor =
    variant === 'accent' ? accent : neutral ? Colors.cardRaised : Colors.bodyBorder;
  return (
    <View
      style={[styles.track, neutral && styles.neutralTrack]}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}>
      {options.map((option) => {
        const isSelected = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.id)}
            style={({ pressed }) => [
              styles.option,
              isSelected && { backgroundColor: selectedColor },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.label, isSelected && (variant === 'accent' ? styles.labelSelected : styles.neutralLabel)]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: Spacing.xs,
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  neutralTrack: {
    backgroundColor: Colors.card,
    marginBottom: Spacing.sm,
  },
  neutralLabel: {
    color: Colors.text,
  },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    textAlign: 'center',
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  labelSelected: {
    color: Colors.onAccent,
  },
});
