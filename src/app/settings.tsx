import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { Link } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Segments } from '@/components/segments';
import { ACCENT_IDS, Accents, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { LANGUAGES } from '@/i18n/languages';
import { useAccent } from '@/lib/accent';
import { useFigure } from '@/lib/figure';
import { useLanguage } from '@/lib/language';

const IS_SHEET = Platform.OS !== 'web';
const HELP_URL = 'https://github.com/KarolinaZielonka/workout-builder/blob/main/docs';
const VERSION = Constants.expoConfig?.version;
const SWATCH_ROWS = [ACCENT_IDS.slice(0, 4), ACCENT_IDS.slice(4)];
const LANGUAGE_OPTIONS = LANGUAGES.map(({ id, name }) => ({ id, label: name }));

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t } = useLanguage();
  const { figure, setFigure } = useFigure();
  const { id: accentId, accent, setAccent } = useAccent();

  const resources = [
    { label: t.settings.privacy, path: language === 'pl' ? 'privacy.md#polityka-prywatności-rusz' : 'privacy.md' },
    { label: t.settings.support, path: language === 'pl' ? 'support.md#pomoc-rusz' : 'support.md' },
  ];

  return (
    // Keep the native sheet from resizing the scroll view over the footer.
    <View collapsable={false} style={styles.screen}>
      <View collapsable={false} style={styles.header}>
        {Platform.OS === 'android' && <View style={styles.grabber} />}
        <Text style={styles.title} accessibilityRole="header">
          {t.settings.title}
        </Text>
      </View>
      <ScrollView
        nestedScrollEnabled
        bounces={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.setting}>
            <Text style={styles.rowLabel}>{t.languageLabel}</Text>
            <Segments
              variant="muted"
              label={t.languageLabel}
              options={LANGUAGE_OPTIONS}
              value={language}
              onChange={setLanguage}
            />
          </View>

          <View style={[styles.setting, styles.divided]}>
            <Text style={styles.rowLabel}>{t.settings.figure}</Text>
            <Segments
              variant="muted"
              label={t.settings.figure}
              options={[
                { id: 'female', label: t.settings.female },
                { id: 'male', label: t.settings.male },
              ]}
              value={figure}
              onChange={setFigure}
            />
          </View>

          <View style={[styles.setting, styles.divided]}>
            <View style={styles.labelRow}>
              <Text style={styles.rowLabel}>{t.settings.colour}</Text>
              <Text style={[styles.colourName, { color: accent }]}>
                {t.settings.colours[accentId]}
              </Text>
            </View>
            <View
              style={styles.swatches}
              accessibilityRole="radiogroup"
              accessibilityLabel={t.settings.colour}>
              {SWATCH_ROWS.map((row) => (
                <View key={row[0]} style={styles.swatchRow}>
                  {row.map((id) => {
                    const isSelected = id === accentId;
                    return (
                      <Pressable
                        key={id}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={t.settings.colours[id]}
                        onPress={() => setAccent(id)}
                        style={({ pressed }) => [
                          styles.swatch,
                          { backgroundColor: Accents[id].accent },
                          isSelected && styles.swatchSelected,
                          pressed && styles.pressed,
                        ]}>
                        {isSelected && (
                          <Ionicons name="checkmark" size={20} color={Colors.onAccent} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.resources}>
          {resources.map(({ label, path }) => (
            <Link key={path} href={`${HELP_URL}/${path}`} asChild>
              <Pressable
                accessibilityRole="link"
                style={({ pressed }) => [styles.resource, pressed && styles.pressed]}>
                <Text style={[styles.rowLabel, { color: accent }]}>{label}</Text>
                <Ionicons name="open-outline" size={18} color={accent} />
              </Pressable>
            </Link>
          ))}
          <Text style={styles.disclaimer}>{t.settings.disclaimer}</Text>
        </View>
      </ScrollView>
      <View style={[styles.about, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
        <Text style={styles.aboutText}>{t.settings.localOnly}</Text>
        {VERSION !== undefined && (
          <Text style={styles.aboutText}>{t.settings.version(VERSION)}</Text>
        )}
      </View>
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
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  card: {
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    backgroundColor: IS_SHEET ? Colors.background : Colors.card,
  },
  setting: {
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  divided: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  rowLabel: {
    color: Colors.text,
    ...Typography.body,
  },
  colourName: {
    ...Typography.caption,
  },
  resources: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  resource: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  disclaimer: {
    ...Typography.caption,
    color: Colors.textDim,
    marginVertical: Spacing.sm,
    lineHeight: 20,
  },
  about: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  aboutText: {
    color: Colors.textDim,
    fontSize: 13,
    textAlign: 'center',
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
  swatches: {
    gap: Spacing.sm,
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.7,
  },
  swatch: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: Colors.text,
  },
});
