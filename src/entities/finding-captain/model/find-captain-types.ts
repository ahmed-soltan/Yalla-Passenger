// Shared by rides and store orders: both need a captain before anything else happens.
import type { LatLng } from '@/entities/store-order/model/store-order-types';
import type { ServiceType } from '@/entities/tracking/model/service-config';

export type OrderStatus = 'SEARCHING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED';

// GET /orders/:id
export type OrderSnapshot = {
  id: string;
  serviceType: ServiceType;
  status: OrderStatus;
  createdAt: string; // ISO, when the search started
  pickup: { label: string; location: LatLng };
  destination: { label: string; location: LatLng };
  amountPiastres: number;
};
