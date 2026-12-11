// features/tracking/model/tracking-types.ts
import type { LatLng } from '@/entities/store-order/model/store-order-types';
import type { ServiceType } from '@/entities/tracking/model/service-config';

// The wording for each kind of service lives in service-config.ts.
// For a ride:  HEADING_TO_PICKUP = captain coming to you, AT_PICKUP = captain arrived,
//              IN_PROGRESS = on the trip, COMPLETED = you arrived.
// For a store order: HEADING_TO_PICKUP = captain going to the store, AT_PICKUP = at the store
//              (buying or collecting), IN_PROGRESS = on the way to you, COMPLETED = delivered.
export type TrackingStatus =
  'HEADING_TO_PICKUP' | 'AT_PICKUP' | 'IN_PROGRESS' | 'AT_DESTINATION' | 'COMPLETED' | 'CANCELLED';

// GET /orders/:id/tracking
export type TrackingSnapshot = {
  orderId: string;
  serviceType: ServiceType;
  status: TrackingStatus;
  etaSeconds: number | null;
  canCancel: boolean;
  captain: {
    id: string;
    name: string;
    rating: number | null;
    tripsCount: number | null;
    avatarUrl: string | null;
    phone: string | null; // ideally a masked or proxy number from your backend
    vehicle: { description: string; plate: string }; // "تويوتا كورولا، أبيض" and "4582 ع ن د"
  };
  captainLocation?: { location: LatLng; updatedAt: string };
  pickup: { label: string; location: LatLng };
  destination: { label: string; location: LatLng };
  // Two legs, already decoded from the Routes API polyline. Send an empty array when a leg is done.
  routeToPickup: LatLng[]; // captain's position -> pickup (only while heading to pickup)
  routeToDestination: LatLng[]; // pickup -> destination, or captain's position -> destination once the trip started
  amountPiastres: number;
  code: string | null; // RIDE: trip PIN. PARCEL: handover code the sender shares. STORE_DELIVERY: null
};

export type TrackingRealtimeUpdate = {
  orderId: string;
  captainLocation: { location: LatLng; updatedAt: string };
  status?: TrackingStatus;
  etaSeconds?: number | null;
  canCancel?: boolean;
  routeToPickup?: LatLng[];
  routeToDestination?: LatLng[];
};

export const stepIndex: Record<TrackingStatus, number> = {
  HEADING_TO_PICKUP: 0,
  AT_PICKUP: 1,
  IN_PROGRESS: 2,
  AT_DESTINATION: 2, // still the last leg: the captain is there but has not handed over yet
  COMPLETED: 3,
  CANCELLED: 0,
};
