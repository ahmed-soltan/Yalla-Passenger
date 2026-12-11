import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { fetchStores } from '@/entities/stores/api/stores-api';
import type { StoreQuery, StoreSort } from '@/entities/stores/api/stores-api';

const round = (n: number) => Math.round(n * 1000) / 1000;

// `enabled` lets a screen wait, for example the search screen until two letters are typed.
export function useStores(query: StoreQuery, enabled = true, limit = 6) {
  return useInfiniteQuery({
    queryKey: [
      'stores',
      query.type,
      round(query.coords.lat),
      round(query.coords.lng),
      query.sort,
      query.openNow,
      query.freeDelivery,
      query.q,
    ],
    queryFn: ({ pageParam }) => fetchStores(query, pageParam, limit),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    enabled,
  });
}

export type { StoreQuery, StoreSort };
