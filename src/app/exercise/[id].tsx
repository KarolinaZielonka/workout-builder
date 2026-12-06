import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body-map';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { EQUIPMENT_LABEL, getExercise, GROUP_LABEL, imageUrls } from '@/data/exercises';
import { useFigure } from '@/lib/figure';
import { DEFAULT_SETS, prescribe } from '@/lib/generator';

const FRAME_LABELS = ['Start', 'End'];

export default function ExerciseScreen() {
  const insets = useSafeAreaInsets();
  const { figure } = useFigure();
  const { id, sets: setsParam } = useLocalSearchParams<{ id: string; sets?: string }>();
  const exercise = getExercise(id);

  if (!exercise) {
    return (
      <View style={styles.missing}>
        <Text style={styles.subtitle}>This exercise is no longer available.</Text>
      </View>
    );
  }

  const plannedSets = Number(setsParam);
  const { sets, target, restSeconds } = prescribe(
    exercise,
    Number.isInteger(plannedSets) && plannedSets > 0 ? plannedSets : DEFAULT_SETS,
  );
  const frames = imageUrls(exercise);

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.lg }]}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{exercise.name}</Text>
      <Text style={styles.subtitle}>
        {GROUP_LABEL[exercise.group]} · {EQUIPMENT_LABEL[exercise.equipment]}
      </Text>

      <View style={styles.stats}>
        <Stat value={String(sets)} label="sets" />
        <Stat value={target} label={exercise.unit === 'reps' ? 'reps' : 'hold'} />
        <Stat value={`${restSeconds} s`} label="rest" />
      </View>

      <View style={styles.card}>
        <BodyMap
          primary={exercise.primary}
          secondary={exercise.secondary}
          figure={figure}
          maxScale={0.7}
        />
        <View style={styles.legend}>
          <LegendItem color={Colors.accent} label="Main muscles" />
          {exercise.secondary.length > 0 && (
            <LegendItem color={Colors.accentDim} label="Helping muscles" />
          )}
        </View>
      </View>

      {frames.length > 0 && (
        <View style={styles.frames}>
          {frames.map((uri, index) => (
            <View key={uri} style={styles.frame}>
              <Image
                source={{ uri }}
                style={styles.image}
                contentFit="cover"
                transition={150}
                accessibilityLabel={`${exercise.name}, ${FRAME_LABELS[index] ?? 'position'}`}
              />
              <Text style={styles.frameLabel}>{FRAME_LABELS[index] ?? `Step ${index + 1}`}</Text>
            </View>
          ))}
        </View>
      )}

      {exercise.instructions.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>How to do it</Text>
          <View style={styles.card}>
            {exercise.instructions.map((step, index) => (
              <View key={step} style={styles.step}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  content: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textDim,
    fontSize: 16,
    marginTop: -Spacing.sm,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  statValue: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendLabel: {
    color: Colors.textDim,
    fontSize: 14,
  },
  frames: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  frame: {
    flex: 1,
    gap: Spacing.xs,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 20,
    backgroundColor: Colors.card,
  },
  frameLabel: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionLabel: {
    color: Colors.textDim,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.sm,
  },
  step: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  stepNumber: {
    color: Colors.accent,
    fontSize: 16,
    fontWeight: '700',
    width: 20,
    fontVariant: ['tabular-nums'],
  },
  stepText: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
    lineHeight: 23,
  },
});
