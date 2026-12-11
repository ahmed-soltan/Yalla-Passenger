import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchPlaceSuggestions } from '@/entities/store-order/api/store-order-api';
import type { LatLng } from '@/entities/store-order/model/store-order-types';

export function usePlaceSuggestions(q: string, coords: LatLng | null, sessionToken: string) {
  return useQuery({
    queryKey: ['place-suggestions', q, sessionToken],
    queryFn: () => fetchPlaceSuggestions(q, coords, sessionToken),
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
