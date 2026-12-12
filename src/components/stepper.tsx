import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLanguage } from '@/lib/language';

type Props = {
  value: number;
  min: number;
  max: number;
  unit: (value: number) => string;
  onChange: (value: number) => void;
};

export function Stepper({ value, min, max, unit, onChange }: Props) {
  const { t } = useLanguage();
  const label = unit(value);

  return (
    <View style={styles.track}>
      <StepButton
        symbol="−"
        label={t.build.oneFewer(value - 1)}
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
      />
      <View
        accessible
        style={styles.value}
        accessibilityRole="adjustable"
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) =>
          onChange(
            Math.max(min, Math.min(max, value + (nativeEvent.actionName === 'increment' ? 1 : -1))),
          )
        }
        accessibilityValue={{ min, max, now: value, text: `${value} ${label}` }}>
        <Text style={styles.number}>{value}</Text>
        <Text style={styles.unit}>{label}</Text>
      </View>
      <StepButton
        symbol="+"
        label={t.build.oneMore(value + 1)}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </View>
  );
}

function StepButton({
  symbol,
  label,
  disabled,
  onPress,
}: {
  symbol: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && styles.buttonPressed,
      ]}>
      <Text style={styles.symbol}>{symbol}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.pill,
    padding: Spacing.xs,
  },
  value: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
  },
  number: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  buttonDisabled: {
    opacity: 0.35,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  symbol: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 28,
  },
});
