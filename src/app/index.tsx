import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body-map';
import { PrimaryButton } from '@/components/primary-button';
import { Segmented } from '@/components/segmented';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  EQUIPMENT_MODES,
  GROUPS,
  groupForSlug,
  type EquipmentMode,
  type GroupId,
} from '@/data/exercises';
import { useFigure } from '@/lib/figure';

const MAX_GROUPS = 3;

const COUNT_OPTIONS = [
  { id: 3, label: '3 exercises' },
  { id: 4, label: '4 exercises' },
];

const FIGURE_OPTIONS = [
  { id: 'female' as const, label: 'Figure A' },
  { id: 'male' as const, label: 'Figure B' },
];

export default function BuildScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { figure, setFigure } = useFigure();
  const [selected, setSelected] = useState<GroupId[]>([]);
  const [equipment, setEquipment] = useState<EquipmentMode>('gym');
  const [count, setCount] = useState(4);

  const toggle = (group: GroupId | undefined) => {
    if (!group) return;
    setSelected((current) => {
      if (current.includes(group)) return current.filter((id) => id !== group);
      if (current.length >= MAX_GROUPS) return current;
      return [...current, group];
    });
  };

  const highlighted = GROUPS.filter((group) => selected.includes(group.id)).flatMap(
    (group) => group.slugs,
  );
  const atLimit = selected.length >= MAX_GROUPS;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.lg }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Build a workout</Text>
        <Text style={styles.subtitle}>
          {atLimit ? 'Three areas selected. Remove one to change.' : 'Tap up to three areas to train.'}
        </Text>

        <View style={styles.card}>
          <BodyMap
            primary={highlighted}
            figure={figure}
            onPress={(slug) => toggle(groupForSlug(slug))}
          />
        </View>

        <View style={styles.chips}>
          {GROUPS.map((group) => {
            const isSelected = selected.includes(group.id);
            const isDisabled = atLimit && !isSelected;
            return (
              <Pressable
                key={group.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected, disabled: isDisabled }}
                disabled={isDisabled}
                onPress={() => toggle(group.id)}
                style={[
                  styles.chip,
                  isSelected && styles.chipSelected,
                  isDisabled && styles.chipDisabled,
                ]}>
                <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                  {group.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Equipment</Text>
        <Segmented options={EQUIPMENT_MODES} value={equipment} onChange={setEquipment} />

        <Text style={styles.sectionLabel}>Length</Text>
        <Segmented options={COUNT_OPTIONS} value={count} onChange={setCount} />

        <Text style={styles.sectionLabel}>Body figure</Text>
        <Segmented options={FIGURE_OPTIONS} value={figure} onChange={setFigure} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <PrimaryButton
          label={selected.length === 0 ? 'Select an area' : 'Generate workout'}
          disabled={selected.length === 0}
          onPress={() =>
            router.push({
              pathname: '/workout',
              params: { groups: selected.join(','), equipment, count: String(count) },
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textDim,
    fontSize: 16,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
  },
  chipSelected: {
    backgroundColor: Colors.accent,
  },
  chipDisabled: {
    opacity: 0.4,
  },
  chipLabel: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  chipLabelSelected: {
    color: Colors.onAccent,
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
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
  },
});
