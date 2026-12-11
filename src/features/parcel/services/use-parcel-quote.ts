import { fetchQuote } from '@/entities/parcel/api/parcel-api';
import { PackageSize } from '@/entities/parcel/model/parcel-types';
import { round } from '@/entities/ride/api/ride-api';
import { LatLng } from '@/entities/store-order/model/store-order-types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

export function useParcelQuote(pickup: LatLng | null, dest: LatLng | null, size: PackageSize, quantity: number) {
  return useQuery({
    queryKey: [
      'parcel-quote',
      pickup && round(pickup.lat),
      pickup && round(pickup.lng),
      dest && round(dest.lat),
      dest && round(dest.lng),
      size,
      quantity,
    ],
    queryFn: () => fetchQuote(pickup as LatLng, dest as LatLng, size, quantity),
    enabled: !!pickup && !!dest,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
