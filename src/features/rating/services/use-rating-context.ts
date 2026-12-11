import { useQuery } from '@tanstack/react-query';

import { fetchContext } from '@/entities/rating/api/rating-api';

export function useRatingContext(orderId: string) {
  return useQuery({
    queryKey: ['rating-context', orderId],
    queryFn: () => fetchContext(orderId),
  });
}
