// features/tracking/services/tracking-api.ts

import { request } from '@/shared/api/client';
import type { TrackingSnapshot, TrackingStatus } from '@/entities/tracking/model/tracking-types';
import type { LatLng } from '@/entities/store-order/model/store-order-types';
import { MOCK_SERVICE_TYPE } from '../model/mock-service-type';

// Set to false to call the real backend while developing.
export const MOCK_TRACKING_ENABLED = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Mock: a 30 second trip you can watch ----------

const startedAt: Record<string, number> = {};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mix = (a: LatLng, b: LatLng, p: number): LatLng => ({
  lat: lerp(a.lat, b.lat, p),
  lng: lerp(a.lng, b.lng, p),
});

function mockTracking(id: string): TrackingSnapshot {
  startedAt[id] ??= Date.now();
  const s = (Date.now() - startedAt[id]) / 1000;
  const start: LatLng = { lat: 30.556, lng: 31.005 };
  const serviceType = MOCK_SERVICE_TYPE; // mock only, see mock-service-type.ts
  const labels = {
    RIDE: ['شارع الوسطاني', 'جامعة المنوفية'],
    STORE_DELIVERY: ['أسواق الأمل', 'شارع الوسطاني'],
    PARCEL: ['شارع الجلاء', 'شارع الوسطاني'],
  }[serviceType];
  const pickup = { label: labels[0], location: { lat: 30.5632, lng: 31.0087 } };
  const destination = { label: labels[1], location: { lat: 30.5587, lng: 31.0142 } };

  let status: TrackingStatus;
  let from: LatLng;
  let to: LatLng;
  let p = 0;
  let eta: number | null;
  if (s < 10) {
    status = 'HEADING_TO_PICKUP';
    from = start;
    to = pickup.location;
    p = s / 10;
    eta = Math.max(1, Math.ceil((10 - s) / 2));
  } else if (s < 14) {
    status = 'AT_PICKUP';
    from = to = pickup.location;
    eta = 0;
  } else if (s < 30) {
    status = 'IN_PROGRESS';
    from = pickup.location;
    to = destination.location;
    p = (s - 14) / 16;
    eta = Math.max(1, Math.ceil((30 - s) / 4));
  } else if (s < 34) {
    status = 'AT_DESTINATION';
    from = to = destination.location;
    eta = 0;
  } else {
    status = 'COMPLETED';
    from = to = destination.location;
    eta = null;
  }

  return {
    orderId: id,
    serviceType,
    status,
    etaSeconds: eta == null ? null : eta * 60,
    canCancel: status === 'HEADING_TO_PICKUP',
    captain: {
      id: 'c1',
      name: 'محمود حسن',
      rating: 4.9,
      tripsCount: 1240,
      avatarUrl: null,
      phone: '01012345678',
      vehicle: { description: 'تويوتا كورولا، أبيض', plate: '4582 ع ن د' },
    },
    captainLocation: { location: mix(from, to, p), updatedAt: new Date().toISOString() },
    pickup,
    destination,
    routeToPickup: status === 'HEADING_TO_PICKUP' ? [mix(from, to, p), pickup.location] : [],
    routeToDestination:
      status === 'IN_PROGRESS'
        ? [mix(from, to, p), destination.location]
        : status === 'COMPLETED' || status === 'AT_DESTINATION'
          ? []
          : [pickup.location, destination.location],
    amountPiastres: { RIDE: 5950, STORE_DELIVERY: 1500, PARCEL: 4000 }[serviceType],
    code: serviceType === 'STORE_DELIVERY' ? null : '4821',
  };
}

export function fetchTracking(id: string): Promise<TrackingSnapshot> {
  if (MOCK_TRACKING_ENABLED) return wait(250).then(() => mockTracking(id));
  return request<TrackingSnapshot>({ method: 'GET', url: `/orders/${id}/tracking` });
}
