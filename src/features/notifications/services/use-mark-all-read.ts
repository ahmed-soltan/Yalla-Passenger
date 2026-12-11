import { useMutation } from '@tanstack/react-query';
import { useRefreshLists } from './use-refresh-lists';
import { markAllRead } from '@/entities/notifications/api/notification-api';

export function useMarkAllRead() {
  const refresh = useRefreshLists();
  return useMutation({ mutationFn: markAllRead, onSuccess: refresh });
}
