import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BodyMap } from '@/components/body-map';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenFooter } from '@/components/screen-footer';
import { Segments } from '@/components/segments';
import { Stepper } from '@/components/stepper';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import {
  ALL_EQUIPMENT,
  HOME_EQUIPMENT,
  GROUPS,
  groupForSlug,
  type GroupId,
  type EquipmentClass,
} from '@/data/exercises';
import { useAccent } from '@/lib/accent';
import { equipmentIssue } from '@/lib/equipment';
import { type EquipmentTap, tapEquipment } from '@/lib/equipment-selection';
import { useFigure } from '@/lib/figure';
import {
  DEFAULT_EXERCISES,
  DEFAULT_MINUTES,
  FULL_BODY_GROUPS,
  MAX_EXERCISES,
  MIN_EXERCISES,
  TIME_OPTIONS,
  type WorkoutLocation,
} from '@/lib/generator';
import { useLanguage } from '@/lib/language';

const MAX_GROUPS = 3;

type LengthMode = 'count' | 'minutes';

export default function BuildScreen() {
  const router = useRouter();
  const { figure } = useFigure();
  const { accent } = useAccent();
  const selectedStyle = { backgroundColor: accent };
  const { t } = useLanguage();
  const [selected, setSelected] = useState<GroupId[]>([]);
  const [location, setLocation] = useState<WorkoutLocation>('gym');
  const [equipmentByLocation, setEquipmentByLocation] = useState<Record<WorkoutLocation, EquipmentClass[]>>({
    gym: ALL_EQUIPMENT,
    home: ['bodyweight'],
  });
  const equipment = equipmentByLocation[location];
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

  const groups = isFullBody ? FULL_BODY_GROUPS : selected;
  const equipmentHint = equipmentIssue(t, selected, equipment, location);
  const minimum = Math.max(MIN_EXERCISES, selected.length);
  const exerciseCount = Math.max(minimum, count);
  const selectedIds = new Set(groups);
  const highlighted = GROUPS.filter((group) => selectedIds.has(group.id)).flatMap(
    (group) => group.slugs,
  );
  const atLimit = !isFullBody && selected.length >= MAX_GROUPS;
  const subtitle = isFullBody
    ? t.build.fullBodyHint
    : atLimit
      ? t.build.limitHint
      : t.build.pickHint;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t.home.build}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.card}>
          <BodyMap
            primary={highlighted}
            figure={figure}
            onPress={(slug) => toggle(groupForSlug(slug))}
          />
        </View>

        <View style={styles.chips}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isFullBody }}
            onPress={toggleFullBody}
            style={[styles.chip, isFullBody && selectedStyle]}>
            <Text style={[styles.chipLabel, isFullBody && styles.chipLabelSelected]}>
              {t.fullBody}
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
                  isSelected && selectedStyle,
                  isDisabled && styles.chipDisabled,
                ]}>
                <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                  {t.group[group.id]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>{t.build.location}</Text>
        <Segments<WorkoutLocation>
          label={t.build.location}
          options={[
            { id: 'home', label: t.build.home },
            { id: 'gym', label: t.build.gym },
          ]}
          value={location}
          onChange={setLocation}
        />
        <EquipmentPicker
          key={location}
          location={location}
          equipment={equipment}
          onChange={(items) => setEquipmentByLocation({ ...equipmentByLocation, [location]: items })}
          equipmentHint={equipmentHint}
        />

        <Text style={styles.sectionLabel}>{t.build.length}</Text>
        <Segments<LengthMode>
          variant="neutral"
          label={t.build.length}
          options={[
            { id: 'count', label: t.build.byExercises },
            { id: 'minutes', label: t.build.byTime },
          ]}
          value={lengthMode}
          onChange={setLengthMode}
        />
        {lengthMode === 'count' ? (
          <Stepper
            value={exerciseCount}
            min={minimum}
            max={MAX_EXERCISES}
            unit={t.exercises}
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
                  accessibilityLabel={`${option} ${t.minutes(option)}`}
                  onPress={() => setMinutes(option)}
                  style={[styles.timeChip, isSelected && selectedStyle]}>
                  <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                    {option} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <ScreenFooter>
        {groups.length > 0 && (
          <Text style={styles.selection}>
            {isFullBody ? t.fullBody : selected.map((group) => t.group[group]).join(' · ')}
            {'  /  '}
            {lengthMode === 'count'
              ? [exerciseCount, t.exercises(exerciseCount)].join(' ')
              : [minutes, t.week.min].join(' ')}
          </Text>
        )}
        <PrimaryButton
          label={
            groups.length === 0
              ? t.build.selectArea
              : equipmentHint
                ? t.build.selectEquipment
                : t.build.generate
          }
          disabled={groups.length === 0 || !!equipmentHint}
          onPress={() =>
            router.push({
              pathname: '/workout',
              params: {
                location,
                groups: groups.join(','),
                equipment: equipment.join(','),
                ...(lengthMode === 'count'
                  ? { count: String(exerciseCount) }
                  : { minutes: String(minutes) }),
              },
            })
          }
        />
      </ScreenFooter>
    </View>
  );
}

function EquipmentPicker({
  location,
  equipment,
  onChange,
  equipmentHint,
}: {
  location: WorkoutLocation;
  equipment: EquipmentClass[];
  onChange: (selection: EquipmentClass[]) => void;
  equipmentHint?: string;
}) {
  const { t } = useLanguage();
  const lastTap = useRef<EquipmentTap | null>(null);
  const options = location === 'home' ? HOME_EQUIPMENT : ALL_EQUIPMENT;
  const selected = new Set(equipment);
  const allSelected = selected.size === options.length;
  const select = (items: EquipmentClass[]) => {
    lastTap.current = null;
    onChange(items);
  };
  const toggle = (id: EquipmentClass, at: number) => {
    const result = tapEquipment(equipment, lastTap.current, { id, at });
    lastTap.current = result.lastTap;
    onChange(result.selection);
  };
  return (
    <>
      <Text style={styles.sectionLabel}>{t.build.equipment}</Text>
      <View style={styles.equipmentChips}>
        <EquipmentChip
          label={t.build.all}
          checked={allSelected}
          onPress={() => select(allSelected ? [] : options)}
        />
        {options.map((id) => {
          const checked = selected.has(id);
          return (
            <EquipmentChip
              key={id}
              label={t.equipmentOption[id]}
              checked={checked}
              onPress={(at) => toggle(id, at)}
              onSelectOnly={() => select([id])}
            />
          );
        })}
      </View>
      {equipmentHint && (
        <Text style={styles.hint} accessibilityLiveRegion="polite">{equipmentHint}</Text>
      )}
    </>
  );
}

function EquipmentChip({
  label,
  checked,
  onPress,
  onSelectOnly,
}: {
  label: string;
  checked: boolean;
  onPress: (at: number) => void;
  onSelectOnly?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      accessibilityActions={
        onSelectOnly ? [{ name: 'selectOnly', label: t.build.selectOnly }] : undefined
      }
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'selectOnly') onSelectOnly?.();
      }}
      onPress={(event) => onPress(event.timeStamp)}
      style={[styles.equipmentChip, checked && styles.equipmentChipChecked]}>
      <Text style={[styles.equipmentLabel, checked && styles.equipmentLabelChecked]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  selection: {
    ...Typography.caption,
    textAlign: 'center',
    color: Colors.textDim,
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.text,
    ...Typography.title,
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
    touchAction: 'manipulation',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.inset,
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
    ...Typography.label,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  timeChips: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timeChip: {
    flexBasis: 64,
    flexGrow: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
  },
});
