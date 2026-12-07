import { useEffect } from 'react';

import { cancelRestAlert, scheduleRestAlert } from '@/lib/rest-alert';

export function useRestAlert(endsAt: number | undefined, body: string) {
  useEffect(() => {
    if (endsAt === undefined || endsAt <= Date.now()) return;
    let cancelled = false;
    let id: string | undefined;
    scheduleRestAlert(endsAt, body)
      .then((scheduled) => {
        if (cancelled) cancelRestAlert(scheduled).catch(() => {});
        else id = scheduled;
      })
      .catch((error) => console.warn('Could not schedule the rest alert', error));
    return () => {
      cancelled = true;
      if (id) cancelRestAlert(id).catch(() => {});
    };
  }, [endsAt, body]);
}
