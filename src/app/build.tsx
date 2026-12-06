import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body-map';
import { PrimaryButton } from '@/components/primary-button';
import { Stepper } from '@/components/stepper';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  ALL_EQUIPMENT,
  EQUIPMENT_OPTIONS,
  GROUPS,
  groupForSlug,
  type GroupId,
  type SelectableEquipment,
} from '@/data/exercises';
import { useFigure } from '@/lib/figure';
import {
  DEFAULT_EXERCISES,
  DEFAULT_MINUTES,
  FULL_BODY_GROUPS,
  MAX_EXERCISES,
  MIN_EXERCISES,
  TIME_OPTIONS,
} from '@/lib/generator';

const MAX_GROUPS = 3;

const EXERCISE_UNIT = { one: 'exercise', other: 'exercises' };

type LengthMode = 'count' | 'minutes';

const LENGTH_MODES: { id: LengthMode; label: string }[] = [
  { id: 'count', label: 'Exercises' },
  { id: 'minutes', label: 'Time' },
];

export default function BuildScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { figure, setFigure } = useFigure();
  const [selected, setSelected] = useState<GroupId[]>([]);
  const [equipment, setEquipment] = useState<SelectableEquipment[]>(ALL_EQUIPMENT);
  const [count, setCount] = useState(DEFAULT_EXERCISES);
  const [isFullBody, setIsFullBody] = useState(false);
  const [lengthMode, setLengthMode] = useState<LengthMode>('count');
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);

  const toggle = (group: GroupId | undefined) => {
    if (!group) return;
    if (isFullBody) {
      setIsFullBody(false);
      setSelected([group]);
      return;
    }
    setSelected((current) => {
      if (current.includes(group)) return current.filter((id) => id !== group);
      if (current.length >= MAX_GROUPS) return current;
      return [...current, group];
    });
  };

  const toggleFullBody = () => {
    setSelected([]);
    setIsFullBody(!isFullBody);
  };

  const hasAllEquipment = equipment.length === ALL_EQUIPMENT.length;
  const toggleEquipment = (id: SelectableEquipment) =>
    setEquipment((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const groups = isFullBody ? FULL_BODY_GROUPS : selected;
  const selectedIds = new Set(groups);
  const highlighted = GROUPS.filter((group) => selectedIds.has(group.id)).flatMap(
    (group) => group.slugs,
  );
  const atLimit = !isFullBody && selected.length >= MAX_GROUPS;
  const subtitle = isFullBody
    ? 'Full body. Tap an area to change.'
    : atLimit
      ? 'Three areas. Remove one to change.'
      : 'Tap up to three areas to train.';

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Build a workout</Text>
        <Text style={styles.subtitle} numberOfLines={1} adjustsFontSizeToFit>
          {subtitle}
        </Text>

        <View style={styles.card}>
          <BodyMap
            primary={highlighted}
            figure={figure}
            onPress={(slug) => toggle(groupForSlug(slug))}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch body figure"
            hitSlop={8}
            onPress={() => setFigure(figure === 'female' ? 'male' : 'female')}
            style={({ pressed }) => [styles.figureSwitch, pressed && styles.pressed]}>
            <Text style={styles.figureSwitchLabel}>⇄</Text>
          </Pressable>
        </View>

        <View style={styles.chips}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isFullBody }}
            onPress={toggleFullBody}
            style={[styles.chip, isFullBody && styles.chipSelected]}>
            <Text style={[styles.chipLabel, isFullBody && styles.chipLabelSelected]}>
              Full body
            </Text>
          </Pressable>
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
        <View style={styles.equipmentChips}>
          <EquipmentChip
            label="All"
            checked={hasAllEquipment}
            onPress={() => setEquipment(hasAllEquipment ? [] : ALL_EQUIPMENT)}
          />
          {EQUIPMENT_OPTIONS.map((option) => (
            <EquipmentChip
              key={option.id}
              label={option.label}
              checked={equipment.includes(option.id)}
              onPress={() => toggleEquipment(option.id)}
            />
          ))}
        </View>
        <Text style={styles.hint}>
          {equipment.length === 0
            ? 'Bodyweight exercises only.'
            : 'Bodyweight exercises are always included.'}
        </Text>

        <Text style={styles.sectionLabel}>Length</Text>
        <View style={styles.segments} accessibilityRole="radiogroup">
          {LENGTH_MODES.map((mode) => {
            const isSelected = lengthMode === mode.id;
            return (
              <Pressable
                key={mode.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setLengthMode(mode.id)}
                style={[styles.segment, isSelected && styles.segmentSelected]}>
                <Text style={[styles.segmentLabel, isSelected && styles.segmentLabelSelected]}>
                  {mode.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {lengthMode === 'count' ? (
          <Stepper
            value={count}
            min={MIN_EXERCISES}
            max={MAX_EXERCISES}
            unit={EXERCISE_UNIT}
            onChange={setCount}
          />
        ) : (
          <View style={styles.timeChips} accessibilityRole="radiogroup">
            {TIME_OPTIONS.map((option) => {
              const isSelected = minutes === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${option} minutes`}
                  onPress={() => setMinutes(option)}
                  style={[styles.timeChip, isSelected && styles.chipSelected]}>
                  <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                    {option} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <PrimaryButton
          label={groups.length === 0 ? 'Select an area' : 'Generate workout'}
          disabled={groups.length === 0}
          onPress={() =>
            router.push({
              pathname: '/workout',
              params: {
                groups: groups.join(','),
                equipment: equipment.join(','),
                ...(lengthMode === 'count'
                  ? { count: String(count) }
                  : { minutes: String(minutes) }),
              },
            })
          }
        />
      </View>
    </View>
  );
}

function EquipmentChip({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.equipmentChip, checked && styles.equipmentChipChecked]}>
      <Text style={[styles.equipmentLabel, checked && styles.equipmentLabelChecked]}>{label}</Text>
    </Pressable>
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
  figureSwitch: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.cardRaised,
  },
  figureSwitchLabel: {
    color: Colors.text,
    fontSize: 20,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.7,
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
  equipmentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  equipmentChip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  equipmentChipChecked: {
    borderColor: Colors.text,
    backgroundColor: Colors.cardRaised,
  },
  equipmentLabel: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  equipmentLabelChecked: {
    color: Colors.text,
  },
  hint: {
    color: Colors.textDim,
    fontSize: 13,
    marginTop: Spacing.sm,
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
  segments: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Radius.pill,
    padding: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  segmentSelected: {
    backgroundColor: Colors.cardRaised,
  },
  segmentLabel: {
    color: Colors.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  segmentLabelSelected: {
    color: Colors.text,
  },
  timeChips: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timeChip: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
  },
});
