// Serialize updates to the one native request so a delayed cancel cannot remove a new rest.
export function createRestAlertQueue(
  schedule: (endsAt: number, title: string, body: string) => Promise<unknown>,
  cancel: () => Promise<void>,
  now = Date.now,
) {
  let pending = Promise.resolve();
  return (endsAt: number, title: string, body: string) => {
    if (endsAt <= now()) return;
    pending = pending
      .then(async () => {
        if (endsAt > now()) await schedule(endsAt, title, body);
      })
      .catch((error) => console.warn('Could not schedule the rest alert', error));
    return () => {
      // At expiry the OS may still be delivering the lock-screen alert.
      if (now() >= endsAt) return;
      pending = pending.then(cancel).catch((error) => console.warn('Could not cancel the rest alert', error));
    };
  };
}
