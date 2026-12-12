import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function izinIste() {
  const { status: existing } =
    await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } =
    await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function hatirlaticiIptal(uid) {
  try {
    const key = `fittrack_reminder_${uid}`;
    const id = await AsyncStorage.getItem(key);
    if (id) {
      await Notifications.cancelScheduledNotificationAsync(id);
      await AsyncStorage.removeItem(key);
    }
  } catch {
    // Sessizce geç
  }
}

export async function hatirlaticiAyarla(uid, hour = 18, minute = 0) {
  const granted = await izinIste();
  if (!granted) return false;

  await hatirlaticiIptal(uid);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hareket zamanı!',
      body: 'Bugünkü aktiviteni kaydetmeyi unutma.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: Number(hour),
      minute: Number(minute),
    },
  });

  await AsyncStorage.setItem(`fittrack_reminder_${uid}`, id);
  return true;
}

export async function testBildirimi() {
  const granted = await izinIste();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'FitTrack Test Bildirimi',
      body: 'Bildirim sistemi sorunsuz çalışıyor!',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
  return true;
}

export async function anlikBildirim(title, body) {
  const granted = await izinIste();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null,
  });
  return true;
}