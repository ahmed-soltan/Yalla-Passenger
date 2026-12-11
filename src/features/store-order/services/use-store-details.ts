import { useQuery } from '@tanstack/react-query';

import { fetchStoreDetails } from '@/entities/store-order/api/store-order-api';
import type { LatLng } from '@/entities/store-order/model/store-order-types';

export function useStoreDetails(id: string, coords: LatLng | null) {
  return useQuery({
    queryKey: ['store', id],
    queryFn: () => fetchStoreDetails(id, coords),
    staleTime: 5 * 60_000,
  });
}
