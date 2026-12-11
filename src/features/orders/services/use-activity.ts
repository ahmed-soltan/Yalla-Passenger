import { useQuery } from '@tanstack/react-query';

import { fetchActivity } from '@/entities/orders/api/orders-api';
import type { ActivityScope } from '@/entities/orders/api/orders-api';

export function useActivity(scope: ActivityScope) {
  return useQuery({
    queryKey: ['activity', scope],
    queryFn: () => fetchActivity(scope),
    refetchInterval: scope === 'active' ? 15_000 : false,
  });
}

export type { ActivityScope };
