import { useState } from 'react';

import type { Exercise, GroupId } from '@/data/exercises';
import { useHistory } from '@/lib/history';
import type { useSession } from '@/lib/session';
import { useWeights } from '@/lib/weights';
import { workoutRecord } from '@/lib/workout-record';

export function useFinish(
  session: ReturnType<typeof useSession>,
  groups: GroupId[],
  workout: Exercise[],
) {
  const { startedAt } = session;
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [finishedId, setFinishedId] = useState<string>();
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);
  const { workouts, add } = useHistory();
  const { saved } = useWeights();
  const record = finishedId && workouts.find((item) => item.id === finishedId);
  const finish = async () => {
    if (startedAt === undefined || saving) return;
    setSaving(true);
    setIsConfirmingFinish(false);
    setFailed(false);
    const completed = workoutRecord(startedAt, groups, workout, session, saved);
    try {
      await add(completed);
      session.stop();
      setFinishedId(completed.id);
    } catch {
      setFailed(true);
    }
    setSaving(false);
  };

  return { finish, saving, failed, setFailed, record, isConfirmingFinish, setIsConfirmingFinish };
}
