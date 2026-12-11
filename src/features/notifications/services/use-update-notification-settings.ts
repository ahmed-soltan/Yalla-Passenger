import { notificationKeys, putSettings } from '@/entities/notifications/api/notification-api';
import { NotificationSettings } from '@/entities/notifications/model/notification-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';

// The switch moves right away, and goes back if the server refuses.
export function useUpdateNotificationSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: putSettings,
    onMutate: async (next) => {
      await qc.cancelQueries({ queryKey: notificationKeys.settings });
      const previous = qc.getQueryData<NotificationSettings>(notificationKeys.settings);
      qc.setQueryData(notificationKeys.settings, next);
      return { previous };
    },
    onError: (_e, _v, ctx) =>
      ctx?.previous && qc.setQueryData(notificationKeys.settings, ctx.previous),
  });
}
