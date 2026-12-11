import { fetchQuote, round } from "@/entities/ride/api/ride-api";
import { LatLng } from "@/entities/store-order/model/store-order-types";
import type { VehicleType } from "@/entities/ride/model/ride-types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useRideQuote(
  pickup: LatLng | null,
  dest: LatLng | null,
  vehicleType: VehicleType
) {
  return useQuery({
    queryKey: [
      'ride-quote',
      pickup && round(pickup.lat),
      pickup && round(pickup.lng),
      dest && round(dest.lat),
      dest && round(dest.lng),
      vehicleType,
    ],
    queryFn: () => fetchQuote(pickup as LatLng, dest as LatLng, vehicleType),
    enabled: !!pickup && !!dest,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}