import { useQuery } from '@tanstack/react-query';

import { fetchCustomPlaceQuote, fetchQuote } from '@/entities/store-order/api/store-order-api';
import type { Destination, LatLng } from '@/entities/store-order/model/store-order-types';

const round = (n: number) => Math.round(n * 1000) / 1000;

export function useDeliveryQuote(storeId: string, destination: Destination | null, enabled = true) {
  const location = destination?.location;
  return useQuery({
    queryKey: [
      'delivery-quote',
      storeId,
      location && round(location.lat),
      location && round(location.lng),
    ],
    queryFn: () => fetchQuote(storeId, location as NonNullable<typeof location>),
    enabled: enabled && !!location,
    staleTime: 60_000,
  });
}

export function useCustomPlaceDeliveryQuote(
  pickup: LatLng | null,
  destination: Destination | null
) {
  const location = destination?.location;
  return useQuery({
    queryKey: [
      'custom-delivery-quote',
      pickup && round(pickup.lat),
      pickup && round(pickup.lng),
      location && round(location.lat),
      location && round(location.lng),
    ],
    queryFn: () => {
      if (!pickup || !location) {
        throw new Error('Pickup and destination are required for a custom-place quote.');
      }
      return fetchCustomPlaceQuote(pickup, location);
    },
    enabled: !!pickup && !!location,
    staleTime: 60_000,
  });
}
