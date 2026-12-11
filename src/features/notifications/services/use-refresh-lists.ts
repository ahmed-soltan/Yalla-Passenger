import { notificationKeys } from "@/entities/notifications/api/notification-api";
import { useQueryClient } from "@tanstack/react-query";

export function useRefreshLists() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: notificationKeys.list });
    qc.invalidateQueries({ queryKey: notificationKeys.unread });
  };
}
