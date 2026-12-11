// app/(app)/(tabs)/notifications.tsx
// The tab bar hides this one (href: null). Open it with router.push('/(app)/(tabs)/notifications').
import { NotificationsPage } from '@/features/notifications/ui/notification-page';

export default function NotificationsRoute() {
  return <NotificationsPage />;
}
