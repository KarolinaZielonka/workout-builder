import Ionicons from '@expo/vector-icons/Ionicons';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Segments } from '@/components/segments';
import { ACCENT_IDS, Accents, Colors, Radius, Spacing } from '@/constants/theme';
import { LANGUAGES } from '@/i18n/languages';
import { useAccent } from '@/lib/accent';
import { useFigure } from '@/lib/figure';
import { useLanguage } from '@/lib/language';

const IS_SHEET = Platform.OS !== 'web';
const LANGUAGE_OPTIONS = LANGUAGES.map(({ id, name }) => ({ id, label: name }));

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t } = useLanguage();
  const { figure, setFigure } = useFigure();
  const { id: accentId, setAccent } = useAccent();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        {Platform.OS === 'android' && <View style={styles.grabber} />}
        <Text style={styles.title} accessibilityRole="header">
          {t.settings.title}
        </Text>
      </View>
      <ScrollView
        nestedScrollEnabled
        bounces={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.lg }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>{t.languageLabel}</Text>
        <Segments
          label={t.languageLabel}
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={setLanguage}
        />

        <Text style={styles.sectionLabel}>{t.settings.figure}</Text>
        <Segments
          label={t.settings.figure}
          options={[
            { id: 'female', label: t.settings.female },
            { id: 'male', label: t.settings.male },
          ]}
          value={figure}
          onChange={setFigure}
        />

        <Text style={styles.sectionLabel}>{t.settings.colour}</Text>
        <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t.settings.colour}>
          {ACCENT_IDS.map((id) => {
            const isSelected = id === accentId;
            return (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={t.settings.colours[id]}
                onPress={() => setAccent(id)}
                style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: Accents[id].accent },
                    isSelected && styles.swatchSelected,
                  ]}>
                  {isSelected && <Ionicons name="checkmark" size={24} color={Colors.onAccent} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: IS_SHEET ? Colors.card : Colors.background,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? Spacing.lg : Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  content: {
    paddingHorizontal: Spacing.lg,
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
  sectionLabel: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  swatch: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: Colors.text,
  },
});
