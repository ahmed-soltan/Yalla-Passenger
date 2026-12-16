// features/notifications/services/push-service.ts
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import * as Device from 'expo-device';
import { AndroidImportance } from 'expo-notifications';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import { request } from '@/shared/api/client';
import { PushData } from '@/entities/notifications/model/notification-types';
import { secureStorage, storageKeys } from '@/shared/lib/storage';

// In development, push-token deletion is skipped while permission and token retrieval still work on a real phone.
const USE_MOCK = __DEV__;

// ---------- Don't ping the person about the chat they are looking at ----------

let activeChatOrderId: string | null = null;
export const setActiveChat = (orderId: string | null) => {
  activeChatOrderId = orderId;
};

// Runs when a push arrives while the app is open. Needs to be set once, early.
Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    const data = n.request.content.data as Partial<PushData> | undefined;
    const hidden = data?.type === 'CHAT_MESSAGE' && data.orderId === activeChatOrderId;
    return {
      // SDK 53 and later use banner and list. Older SDKs read shouldShowAlert.
      shouldShowAlert: !hidden,
      shouldShowBanner: !hidden,
      shouldShowList: !hidden,
      shouldPlaySound: !hidden,
      shouldSetBadge: false,
    };
  },
});

// ---------- Android channels: the person can tune each one in system settings ----------

export async function setupChannels() {
  if (Platform.OS !== 'android') return;
  const common = { lightColor: '#E8754F', vibrationPattern: [0, 250, 250, 250] };
  await Notifications.setNotificationChannelAsync('orders', {
    name: 'تحديثات الطلبات',
    importance: AndroidImportance.HIGH,
    ...common,
  });
  await Notifications.setNotificationChannelAsync('chat', {
    name: 'رسائل الكابتن',
    importance: AndroidImportance.HIGH,
    ...common,
  });
  await Notifications.setNotificationChannelAsync('promos', {
    name: 'العروض',
    importance: AndroidImportance.DEFAULT,
  });
}

// ---------- Permission ----------

export type PushPermission = 'granted' | 'denied' | 'undetermined';

export async function getPushPermission(): Promise<PushPermission> {
  const p = await Notifications.getPermissionsAsync();
  return p.granted ? 'granted' : p.status === 'undetermined' ? 'undetermined' : 'denied';
}

// Shows the system prompt only the first time. After a refusal the phone won't show it again.
export async function requestPushPermission(): Promise<PushPermission> {
  const current = await getPushPermission();
  if (current !== 'undetermined') return current;
  const r = await Notifications.requestPermissionsAsync();
  return r.granted ? 'granted' : 'denied';
}

export const openSystemSettings = () => Linking.openSettings();

// ---------- Token ----------

let currentToken: string | null = null;

// Gets this phone's token after sign-in or permission is granted.
export async function registerPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null; // simulators have no push token
  if ((await getPushPermission()) !== 'granted') return null;
  await setupChannels();

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined
  );
  currentToken = token;
  return token;
}

// Call it on logout, so the next person on this phone doesn't get the previous person's notifications.
export async function unregisterPushToken() {
  const token = currentToken ?? (await secureStorage.get(storageKeys.pushToken));
  currentToken = null;
  if (token && !USE_MOCK) {
    await request<void>({ method: 'DELETE', url: '/devices/push-token', data: { token } });
  }
  await secureStorage.remove(storageKeys.pushToken);
}

// The first time something matters (the first order), ask, and register if the person agrees.
export async function askForPushPermission() {
  const p = await requestPushPermission();
  if (p === 'granted') await registerPushToken();
  return p;
}

// ---------- Hook for the notifications screen ----------

export function usePushPermission() {
  const [permission, setPermission] = useState<PushPermission | null>(null);
  const refresh = useCallback(() => getPushPermission().then(setPermission), []);

  useEffect(() => {
    refresh();
    // The person may have changed it in the phone's settings and come back.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  const enable = useCallback(async () => {
    const p = await askForPushPermission();
    setPermission(p);
    return p;
  }, []);

  return { permission, enable, refresh };
}
