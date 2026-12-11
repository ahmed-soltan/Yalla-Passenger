// features/parcel/services/parcel-api.ts

import { request } from '@/shared/api/client';
import type {
  CreateParcelInput,
  PackageSize,
  ParcelQuote,
} from '@/entities/parcel/model/parcel-types';
import type { LatLng } from '@/entities/store-order/model/store-order-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function fetchQuote(
  pickup: LatLng,
  dest: LatLng,
  size: PackageSize,
  quantity: number
): Promise<ParcelQuote> {
  if (USE_MOCK) {
    const fee = { SMALL: 2800, MEDIUM: 4000, LARGE: 6500 }[size];
    return wait(400).then(() => ({
      shippingFeePiastres: fee,
      etaMin: 25,
      etaMax: 35,
      distanceMeters: 6400,
      vehicleType: size === 'LARGE' ? 'CAR' : 'MOTORCYCLE',
    }));
  }
  return request<ParcelQuote>({
    method: 'GET',
    url: '/orders/parcel/quote',
    params: {
      serviceType: 'PARCEL',
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      destLat: dest.lat,
      destLng: dest.lng,
      packageSize: size,
      packageCount: quantity,
    },
  });
}

export function postParcel(
  input: CreateParcelInput,
  idempotencyKey: string
): Promise<{ orderId: string }> {
  if (USE_MOCK) return wait(700).then(() => ({ orderId: 'dev-parcel-1' }));
  return request<{ orderId: string }>({
    method: 'POST',
    url: '/orders/parcel',
    data: { ...input, idempotencyKey },
  });
}
