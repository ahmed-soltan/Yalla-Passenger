import { useQuery } from '@tanstack/react-query';

import { fetchTracking, MOCK_TRACKING_ENABLED } from '@/entities/tracking/api/tracking-api';

export function useTracking(orderId: string) {
  return useQuery({
    queryKey: ['tracking', orderId],
    queryFn: () => fetchTracking(orderId),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: MOCK_TRACKING_ENABLED
      ? (q) => (['COMPLETED', 'CANCELLED'].includes(q.state.data?.status ?? '') ? false : 4000)
      : false,
  });
}
