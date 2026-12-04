import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { WorkoutSummary } from '@/components/workout-summary';
import { Colors, Spacing } from '@/constants/theme';
import { useHistory } from '@/lib/history';

export default function SavedSummaryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts } = useHistory();
  const record = workouts.find((workout) => workout.id === id);

  if (!record) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>This workout is no longer saved.</Text>
      </View>
    );
  }

  return <WorkoutSummary record={record} animate={false} onDone={() => router.back()} />;
}

const styles = StyleSheet.create({
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  missingText: {
    color: Colors.textDim,
    fontSize: 16,
  },
});
