import AsyncStorage from '@react-native-async-storage/async-storage';

// V2 adds optional set weights and pause data. V1 records remain valid.
export async function readWorkoutData(key: string) {
  const current = await AsyncStorage.getItem(key);
  if (current !== null) return current;
  const legacyKey = key.replace(':v2', ':v1');
  const legacy = await AsyncStorage.getItem(legacyKey);
  if (legacy !== null) {
    await AsyncStorage.setItem(key, legacy);
    await AsyncStorage.removeItem(legacyKey);
  }
  return legacy;
}
