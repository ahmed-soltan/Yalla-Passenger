// features/notifications/ui/notifications-provider.tsx
// Mount once in the root layout, inside the QueryClientProvider, around the signed-in part of the app.
//   <NotificationsProvider enabled={isSignedIn}>...</NotificationsProvider>
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { routeFor, type PushData } from '@/entities/notifications/model/notification-types';
import { registerPushToken } from '@/features/notifications/services/push-service';
import { notificationKeys } from '@/entities/notifications/api/notification-api';
import { useSavePushToken } from '@/shared/services/use-save-push-token';
import { secureStorage, storageKeys } from '@/shared/lib/storage';
import { getAuthDeviceInfo } from '@/shared/lib/device';

const route = (path: string) => path as never;

// Remember the pushes already acted on, because the "last response" hook can return the same one again.
const handled = new Set<string>();

// A push means something changed on the server, so refresh what the open screens show.
function refreshFor(qc: QueryClient, data?: Partial<PushData>) {
  qc.invalidateQueries({ queryKey: notificationKeys.list });
  qc.invalidateQueries({ queryKey: notificationKeys.unread });
  qc.invalidateQueries({ queryKey: ['activity'] });
  const id = data?.orderId;
  if (id) {
    qc.invalidateQueries({ queryKey: ['tracking', id] });
    qc.invalidateQueries({ queryKey: ['order', id] });
    qc.invalidateQueries({ queryKey: ['order-details', id] });
    if (data?.type === 'CHAT_MESSAGE') qc.invalidateQueries({ queryKey: ['chat', id] });
  }
}

export function NotificationsProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const { mutateAsync } = useSavePushToken();

  const open = (response: Notifications.NotificationResponse) => {
    const key = response.notification.request.identifier;
    if (handled.has(key)) return;
    handled.add(key);
    const data = response.notification.request.content.data as Partial<PushData> | undefined;
    if (!data?.type) return;
    router.push(route(routeFor({ type: data.type, orderId: data.orderId })));
  };

  // Register this phone once the person is signed in (does nothing until permission is granted).
  useEffect(() => {
    if (!enabled) return;

    async function setupPushNotifications() {
      const token = await registerPushToken();
      if (!token) return;

      const savedToken = await secureStorage.get(storageKeys.pushToken);
      if (savedToken === token) return;
      const device = await getAuthDeviceInfo();

      await mutateAsync({ token, platform: Platform.OS, device });
      await secureStorage.set(storageKeys.pushToken, token);
    }

    setupPushNotifications().catch((error: unknown) => {
      console.error('Failed to setup push notifications:', error);
    });
  }, [enabled, mutateAsync]);

  // A push arrived while the app is open.
  useEffect(() => {
    if (!enabled) return;
    const sub = Notifications.addNotificationReceivedListener((n) =>
      refreshFor(qc, n.request.content.data as Partial<PushData>)
    );
    return () => sub.remove();
  }, [enabled, qc]);

  // A push was tapped while the app was running or in the background.
  useEffect(() => {
    if (!enabled) return;
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // A push was tapped while the app was closed.
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (enabled && last) open(last);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, last]);

  return <>{children}</>;
}
