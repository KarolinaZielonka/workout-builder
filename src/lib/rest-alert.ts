import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

const CHANNEL_ID = 'rest';

let channelId: string | undefined;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function prepareRestAlerts(channelName: string): Promise<void> {
  // Android 13+ shows no permission prompt until a channel exists.
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: channelName,
      importance: AndroidImportance.HIGH,
    });
    channelId = CHANNEL_ID;
  } catch (error) {
    console.warn('Could not create the rest timer channel, using the default one', error);
  }
  const current = await Notifications.getPermissionsAsync();
  if (!current.granted && current.canAskAgain) await Notifications.requestPermissionsAsync();
}

export function scheduleRestAlert(endsAt: number, title: string, body: string): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: endsAt,
      channelId,
    },
  });
}

export function cancelRestAlert(id: string): Promise<void> {
  return Notifications.cancelScheduledNotificationAsync(id);
}
