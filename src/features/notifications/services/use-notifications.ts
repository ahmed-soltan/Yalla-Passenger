import { fetchPage, notificationKeys } from '@/entities/notifications/api/notification-api';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
