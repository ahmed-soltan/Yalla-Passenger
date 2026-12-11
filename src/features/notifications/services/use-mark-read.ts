import { useMutation } from "@tanstack/react-query";
import { useRefreshLists } from "./use-refresh-lists";
import { markRead } from "@/entities/notifications/api/notification-api";

export function useMarkRead() {
  const refresh = useRefreshLists();
  return useMutation({ mutationFn: markRead, onSuccess: refresh });
}
