import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSnapshot } from '@/lib/validation';

export async function readSession(key: string) {
  const current = await AsyncStorage.getItem(key);
  const raw = current ?? (await AsyncStorage.getItem('session:v1'));
  if (raw === null) return;
  const snapshot: unknown = JSON.parse(raw);
  if (!isSnapshot(snapshot)) throw new Error('Invalid workout in progress');
  if (current === null) {
    await AsyncStorage.setItem(key, raw);
    await AsyncStorage.removeItem('session:v1');
  }
  return snapshot;
}
