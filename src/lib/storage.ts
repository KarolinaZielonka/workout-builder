import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSnapshot } from '@/lib/validation';

export async function readSession(key: string) {
  const current = await AsyncStorage.getItem(key);
  const raw =
    current ??
    (await AsyncStorage.getItem('session:v2')) ??
    (await AsyncStorage.getItem('session:v1'));
  if (raw === null) return;
  const snapshot: unknown = JSON.parse(raw);
  if (!isSnapshot(snapshot)) throw new Error('Invalid workout in progress');
  if (current === null) {
    // Earlier plans implicitly allowed bodyweight, including when equipment was empty.
    snapshot.request.equipment.push('bodyweight');
    await AsyncStorage.setItem(key, JSON.stringify(snapshot));
    await AsyncStorage.multiRemove(['session:v1', 'session:v2']);
  }
  return snapshot;
}
