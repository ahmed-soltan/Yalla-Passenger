import { fetchUnread, notificationKeys } from '@/entities/notifications/api/notification-api';
import { useQuery } from '@tanstack/react-query';

export function useUnreadCount() {
  return useQuery({ queryKey: notificationKeys.unread, queryFn: fetchUnread, staleTime: 30_000 });
}
