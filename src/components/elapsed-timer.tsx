import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';
import { formatElapsed } from '@/lib/format';

export function ElapsedTimer({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(startedAt);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Text style={styles.time} accessibilityLabel="Workout time">
      {formatElapsed(now - startedAt)}
    </Text>
  );
}

const styles = StyleSheet.create({
  time: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
