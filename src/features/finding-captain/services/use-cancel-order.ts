import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelOrder } from '@/entities/finding-captain/api/finding-captain-api';
import { cancelRide } from '@/entities/ride/api/ride-api';
import type { ServiceType } from '@/entities/tracking/model/service-config';

export function useCancelOrder(id: string, serviceType?: ServiceType) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      serviceType === 'RIDE'
        ? cancelRide(id, 'CHANGED_MY_MIND').then(() => undefined)
        : cancelOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['order', id] }),
  });
}
