import { useMutation, useQueryClient } from '@tanstack/react-query';

import { postRating } from '@/entities/rating/api/rating-api';
import type { RatingInput } from '@/entities/rating/model/rating-types';

export function useSubmitRating(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RatingInput) => postRating(orderId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rating-context', orderId] });
      queryClient.invalidateQueries({ queryKey: ['activity'] });
    },
  });
}
