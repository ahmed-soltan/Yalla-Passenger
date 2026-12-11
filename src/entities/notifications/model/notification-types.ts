// features/notifications/model/notifications-types.ts

// Every push and every row in the notifications list has one of these types.
export type PushType =
  | 'CAPTAIN_ASSIGNED'
  | 'CAPTAIN_ARRIVED' // at the pickup
  | 'TRIP_STARTED'
  | 'CAPTAIN_AT_DESTINATION'
  | 'ORDER_COMPLETED'
  | 'ORDER_CANCELLED'
  | 'NO_CAPTAIN'
  | 'CHAT_MESSAGE'
  | 'HELP_UPDATE'
  | 'PROMO'
  | 'SYSTEM';

// The `data` object inside a push. Keep it small, and never put personal details in it.
export type PushData = { type: PushType; orderId?: string };

// One row in the notifications list (GET /notifications)
export type AppNotification = {
  id: string;
  type: PushType;
  title: string;
  body: string;
  createdAt: string; // ISO
  isRead: boolean;
  readAt: string | null;
  orderId: string | null;
};

export type NotificationsPage = {
  items: AppNotification[];
  nextCursor: string | null;
  unreadCount: number;
};

// GET and PUT /notification-settings
export type NotificationSettings = {
  orders: boolean; // order updates: the backend always sends these, the switch is shown locked
  chat: boolean;
  promos: boolean;
};

// Where a tap on a notification leads.
export function routeFor(d: PushData): string {
  const id = d.orderId;
  switch (d.type) {
    case 'CAPTAIN_ASSIGNED':
    case 'CAPTAIN_ARRIVED':
    case 'TRIP_STARTED':
    case 'CAPTAIN_AT_DESTINATION':
      return id ? `/(app)/orders/tracking?orderId=${id}` : '/(app)/(tabs)/orders';
    case 'ORDER_COMPLETED':
      return id ? `/(app)/orders/rating?orderId=${id}` : '/(app)/(tabs)/orders';
    case 'ORDER_CANCELLED':
      return id ? `/(app)/orders/${id}` : '/(app)/(tabs)/orders';
    case 'NO_CAPTAIN':
      return id ? `/(app)/orders/finding-captain?orderId=${id}` : '/(app)/(tabs)/orders';
    case 'CHAT_MESSAGE':
      return id ? `/(app)/orders/chat?orderId=${id}` : '/(app)/(tabs)/orders';
    case 'HELP_UPDATE':
      return id ? `/(app)/help?orderId=${id}` : '/(app)/(tabs)/orders';
    case 'PROMO':
      return '/(app)/(tabs)/services';
    default:
      return '/(app)/(tabs)/notifications';
  }
}
