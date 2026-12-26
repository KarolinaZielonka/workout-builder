import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSnapshot } from '@/lib/validation';

export async function readSession(key: string) {
  const current = await AsyncStorage.getItem(key);
  const v4 = current ?? (await AsyncStorage.getItem('session:v4'));
  const previous = v4 ?? (await AsyncStorage.getItem('session:v3'));
  const raw =
    previous ??
    (await AsyncStorage.getItem('session:v2')) ??
    (await AsyncStorage.getItem('session:v1'));
  if (raw === null) return;
  const snapshot: unknown = JSON.parse(raw);
  if (!isSnapshot(snapshot)) throw new Error('Invalid workout in progress');
  if (current === null) {
    // Earlier plans implicitly allowed bodyweight, including when equipment was empty.
    if (previous === null) snapshot.request.equipment.push('bodyweight');
    if (v4 === null) snapshot.targets = {};
    snapshot.request.location = 'gym';
    await AsyncStorage.setItem(key, JSON.stringify(snapshot));
    await AsyncStorage.multiRemove(['session:v1', 'session:v2', 'session:v3', 'session:v4']);
  }
  return snapshot;
}
