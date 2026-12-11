// entities/notifications/api/notification-api.ts

import { request } from '@/shared/api/client';
import {
  AppNotification,
  NotificationSettings,
  NotificationsPage,
} from '../model/notification-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

// ---------- Mock ----------

let mockItems: AppNotification[] = [
  {
    id: 'n1',
    type: 'CAPTAIN_AT_DESTINATION',
    title: 'الكابتن وصل عندك',
    body: 'محمود وصل. استلم طلبك.',
    createdAt: ago(2),
    isRead: false,
    readAt: null,
    orderId: 'a2',
  },
  {
    id: 'n2',
    type: 'CHAT_MESSAGE',
    title: 'رسالة من محمود',
    body: 'أنا قدام العمارة',
    createdAt: ago(4),
    isRead: false,
    readAt: null,
    orderId: 'a2',
  },
  {
    id: 'n3',
    type: 'CAPTAIN_ASSIGNED',
    title: 'لقينا كابتن',
    body: 'محمود في الطريق للمحل.',
    createdAt: ago(12),
    isRead: true,
    readAt: new Date().toISOString(),
    orderId: 'a2',
  },
  {
    id: 'n4',
    type: 'PROMO',
    title: 'خصم ٣٠٪ على أول طلب',
    body: 'بيتطبق تلقائي وقت التأكيد.',
    createdAt: ago(60 * 26),
    isRead: false,
    readAt: null,
    orderId: null,
  },
  {
    id: 'n5',
    type: 'ORDER_COMPLETED',
    title: 'وصل طلبك',
    body: 'قيّم الكابتن وساعدنا نتحسّن.',
    createdAt: ago(60 * 27),
    isRead: true,
    readAt: new Date().toISOString(),
    orderId: 'p2',
  },
  {
    id: 'n6',
    type: 'HELP_UPDATE',
    title: 'رددنا على مشكلتك',
    body: 'فريق الدعم رد على الشكوى رقم HLP-20931.',
    createdAt: ago(60 * 24 * 4),
    isRead: true,
    readAt: new Date().toISOString(),
    orderId: 'p1',
  },
  {
    id: 'n7',
    type: 'ORDER_CANCELLED',
    title: 'اتلغى الطلب',
    body: 'مفيش كباتن متاحين وقتها. مفيش رسوم عليك.',
    createdAt: ago(60 * 24 * 6),
    isRead: true,
    readAt: new Date().toISOString(),
    orderId: 'p3',
  },
];
let mockSettings: NotificationSettings = { orders: true, chat: true, promos: true };
export const unreadOf = (items: AppNotification[]) => items.filter((i) => !i.isRead).length;

// ---------- Fetchers ----------

export function fetchPage(cursor: string | null): Promise<NotificationsPage> {
  if (USE_MOCK) {
    return wait(350).then(() => ({
      items: [...mockItems].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      nextCursor: null,
      unreadCount: unreadOf(mockItems),
    }));
  }
  return request<NotificationsPage>({
    method: 'GET',
    url: '/notifications',
    params: { cursor: cursor ?? undefined, limit: 20 },
  });
}

export function fetchUnread(): Promise<number> {
  if (USE_MOCK) return wait(150).then(() => unreadOf(mockItems));
  return request<{ count: number }>({ method: 'GET', url: '/notifications/unread-count' }).then(
    (r) => r.count
  );
}

export function markRead(id: string): Promise<void> {
  if (USE_MOCK) {
    mockItems = mockItems.map((i) =>
      i.id === id ? { ...i, isRead: true, readAt: new Date().toISOString() } : i
    );
    return wait(150) as Promise<void>;
  }
  return request<void>({ method: 'POST', url: `/notifications/${id}/read` });
}

export function markAllRead(): Promise<void> {
  if (USE_MOCK) {
    mockItems = mockItems.map((i) => ({ ...i, isRead: true, readAt: new Date().toISOString() }));
    return wait(200) as Promise<void>;
  }
  return request<void>({ method: 'POST', url: '/notifications/read-all' });
}

export function fetchSettings(): Promise<NotificationSettings> {
  if (USE_MOCK) return wait(200).then(() => mockSettings);
  return request<NotificationSettings>({ method: 'GET', url: '/notification-settings' });
}

export function putSettings(s: NotificationSettings): Promise<NotificationSettings> {
  if (USE_MOCK) {
    mockSettings = s;
    return wait(200).then(() => s);
  }
  return request<NotificationSettings>({ method: 'PUT', url: '/notification-settings', data: s });
}

// ---------- Hooks ----------

export const notificationKeys = {
  list: ['notifications'] as const,
  unread: ['notifications-unread'] as const,
  settings: ['notification-settings'] as const,
};
