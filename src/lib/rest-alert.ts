import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Alert, AppState, Linking, Platform } from 'react-native';

import type { Translations } from '@/i18n/en';

const CHANNEL_ID = 'rest';
const ALERT_ID = 'active-workout-rest';
let warned = false;

Notifications.setNotificationHandler({
  handleNotification: async () => {
    const show = AppState.currentState !== 'active';
    return {
      shouldShowBanner: show,
      shouldShowList: show,
      shouldPlaySound: show,
      shouldSetBadge: false,
    };
  },
});

export async function prepareRestAlerts(t: Translations): Promise<void> {
  // Android 13+ needs a channel before the permission prompt.
  const channel = Platform.OS === 'android'
    ? await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: t.alert.channel,
        importance: AndroidImportance.HIGH,
        sound: 'default',
        enableVibrate: true,
      })
    : null;
  let permissions = await Notifications.getPermissionsAsync();
  if (!permissions.granted && permissions.canAskAgain) {
    permissions = await Notifications.requestPermissionsAsync();
  }
  const blocked =
    !permissions.granted ||
    permissions.ios?.allowsDisplayOnLockScreen === false ||
    channel?.importance === AndroidImportance.NONE ||
    channel?.lockscreenVisibility === AndroidNotificationVisibility.SECRET;
  if (warned) return;
  if (blocked) {
    warned = true;
    Alert.alert(t.alert.blocked, t.alert.enable, [
      { text: t.workout.cancel, style: 'cancel' },
      { text: t.settings.title, onPress: () => Linking.openSettings().catch(console.warn) },
    ]);
    return;
  }
  if (Platform.OS !== 'android') return;
  const exact = await Notifications.getExactAlarmPermissionsAsync();
  if (!exact.granted && exact.canAskAgain) {
    warned = true;
    Alert.alert(t.alert.channel, t.alert.timing, [
      { text: t.workout.cancel, style: 'cancel' },
      {
        text: t.settings.title,
        onPress: () => Notifications.requestExactAlarmPermissionsAsync().catch(console.warn),
      },
    ]);
  }
}

export function scheduleRestAlert(endsAt: number, title: string, body: string) {
  return Notifications.scheduleNotificationAsync({
    identifier: ALERT_ID,
    content: { title, body, sound: 'default' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: endsAt,
      channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
    },
  });
}

export function cancelRestAlert() {
  return Notifications.cancelScheduledNotificationAsync(ALERT_ID);
}
