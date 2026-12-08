import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius } from '@/constants/theme';
import { LANGUAGES } from '@/i18n/languages';
import { useLanguage } from '@/lib/language';

export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel={t.languageLabel}>
      {LANGUAGES.map((option) => {
        const isSelected = option.id === language;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.name}
            onPress={() => setLanguage(option.id)}
            style={({ pressed }) => [
              styles.option,
              isSelected && styles.optionSelected,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.short}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  option: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  optionSelected: {
    backgroundColor: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '700',
  },
  labelSelected: {
    color: Colors.onAccent,
  },
});
