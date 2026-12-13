import { useEffect } from 'react';

import { getExercise } from '@/data/exercises';
import type { SessionSnapshot } from '@/lib/active-session';
import { useLanguage } from '@/lib/language';
import { cancelRestAlert, scheduleRestAlert } from '@/lib/rest-alert';
import { createRestAlertQueue } from '@/lib/rest-alert-queue';

const updateAlert = createRestAlertQueue(scheduleRestAlert, cancelRestAlert);

export function useRestAlert(snapshot?: SessionSnapshot) {
  const { t } = useLanguage();
  const rest = snapshot?.pausedAt === undefined ? snapshot?.rest : undefined;
  const endsAt = rest?.endsAt;
  const exercise = rest && getExercise(rest.exerciseId);
  const next = rest && snapshot ? snapshot.repsBySet[rest.exerciseId].indexOf(null) : -1;
  const body = exercise && next !== -1
    ? t.alert.nextSet(next + 1, t.exerciseName(exercise))
    : t.alert.nextExercise;

  useEffect(() => {
    if (endsAt !== undefined) return updateAlert(endsAt, t.alert.title, body);
  }, [endsAt, t.alert.title, body]);
}
