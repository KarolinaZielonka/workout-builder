import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlowBackground } from '@/components/glow-background';
import { ResumeCard } from '@/components/resume-card';
import { WeekStrip } from '@/components/week-strip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useHistory } from '@/lib/history';
import { useLanguage } from '@/lib/language';
import { useNow } from '@/lib/use-now';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { workouts } = useHistory();
  const { accent } = useAccent();
  const { t } = useLanguage();
  const now = useNow();

  return (
    <View style={styles.screen}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}>
        <View>
          <Text style={styles.headline} accessibilityRole="header">
            {t.home.headline}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.settings.open}
            onPress={() => router.push('/settings')}
            style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
            <Ionicons name="settings-outline" size={22} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.actions}>
          <WeekStrip workouts={workouts} now={now} />
          <ResumeCard />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.home.build}
            onPress={() => router.push('/build')}
            style={({ pressed }) => [
              styles.build,
              { backgroundColor: accent },
              pressed && styles.pressed,
            ]}>
            <View style={styles.buildText}>
              <Text style={styles.buildTitle}>{t.home.build}</Text>
              <Text style={styles.buildHint}>{t.home.buildHint}</Text>
            </View>
            <View style={styles.buildCircle}>
              <Text style={[styles.buildArrow, { color: accent }]}>→</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xl,
  },
  headline: {
    color: Colors.text,
    fontSize: 84,
    lineHeight: 82,
    fontWeight: '800',
    letterSpacing: -3,
  },
  settings: {
    position: 'absolute',
    top: -Spacing.lg,
    right: 0,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  actions: {
    gap: Spacing.md,
  },
  build: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 112,
    paddingVertical: Spacing.lg,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.md,
    borderRadius: Radius.card,
  },
  pressed: {
    opacity: 0.8,
  },
  buildText: {
    flex: 1,
    gap: Spacing.xs,
  },
  buildTitle: {
    color: Colors.onAccent,
    fontSize: 24,
    fontWeight: '700',
  },
  buildHint: {
    color: Colors.onAccent,
    fontSize: 15,
    opacity: 0.7,
  },
  buildCircle: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.onAccent,
  },
  buildArrow: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 30,
  },
});
