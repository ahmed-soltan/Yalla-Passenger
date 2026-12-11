import { useQuery } from '@tanstack/react-query';

import { fetchReverse } from '@/entities/store-order/api/store-order-api';
import type { LatLng } from '@/entities/store-order/model/store-order-types';

const round = (n: number) => Math.round(n * 1000) / 1000;

export function useReverseGeocode(coords: LatLng | null) {
  return useQuery({
    queryKey: ['reverse', coords && round(coords.lat), coords && round(coords.lng)],
    queryFn: () => fetchReverse(coords as LatLng),
    enabled: !!coords,
    staleTime: 60 * 60_000,
  });
}
