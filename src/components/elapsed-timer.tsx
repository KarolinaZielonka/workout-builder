import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';
import { formatElapsed } from '@/lib/format';
import { useLanguage } from '@/lib/language';

export function ElapsedTimer({ startedAt }: { startedAt: number }) {
  const { t } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Text
      style={styles.time}
      accessibilityLabel={[t.workout.time, formatElapsed(now - startedAt)].join(' ')}>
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
