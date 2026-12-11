import { fetchSettings, notificationKeys } from "@/entities/notifications/api/notification-api";
import { useQuery } from "@tanstack/react-query";

export function useNotificationSettings() {
  return useQuery({ queryKey: notificationKeys.settings, queryFn: fetchSettings });
}
