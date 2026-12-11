import { useMutation, useQueryClient } from '@tanstack/react-query';

import { retrySearch } from '@/entities/finding-captain/api/finding-captain-api';

export function useRetrySearch(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => retrySearch(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['order', id] }),
  });
}
