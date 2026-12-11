
import type { ServiceType } from '@/entities/tracking/model/service-config';

export type OrderStatusCode =
  | 'SEARCHING' | 'ACCEPTED' | 'ARRIVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export type FareLine = { label: string; amountPiastres: number; kind: 'charge' | 'discount' };

// GET /orders/:id
export type OrderDetails = {
  id: string;
  orderNumber: string; // what the customer sees, e.g. "YL-10482"
  serviceType: ServiceType;
  status: OrderStatusCode;
  createdAt: string; // ISO
  title: string; // "مشوار" or the store name
  store: { id: string; category: string } | null; // for reorder, only for store orders
  pickup: { label: string };
  destination: { label: string };
  items: { name: string; quantity: number; unit: string | null }[];
  customerInstructions: string | null;
  captain: { name: string; vehicle: string; plate: string } | null;
  cancelReason: string | null;
  // Rides: the fare. Store orders and parcels: the delivery fee only. Never send the price of the products,
  // because nobody knows it until the captain buys them and shows the receipt.
  fare: { lines: FareLine[]; totalPiastres: number };
  payments: { purpose: 'GOODS' | 'SERVICE_FEE'; method: 'CASH'; paid: boolean }[];
  myRating: number | null;
  canRate: boolean;
  canReorder: boolean;
};

export const ACTIVE: OrderStatusCode[] = [
  'SEARCHING',
  'ACCEPTED',
  'ARRIVED',
  'IN_PROGRESS',
];
export const isActive = (s: OrderStatusCode) => ACTIVE.includes(s);

export const kindLabel: Record<ServiceType, string> = {
  RIDE: 'مشوار',
  STORE_DELIVERY: 'طلب',
  PARCEL: 'طرد',
};

export const statusInfo: Record<
  OrderStatusCode,
  { label: string; tone: 'active' | 'done' | 'cancelled' }
> = {
  SEARCHING: { label: 'بندوّر على كابتن', tone: 'active' },
  ACCEPTED: { label: 'الكابتن في الطريق', tone: 'active' },
  ARRIVED: { label: 'الكابتن وصل', tone: 'active' },
  IN_PROGRESS: { label: 'في الطريق ليك', tone: 'active' },
  COMPLETED: { label: 'تم', tone: 'done' },
  CANCELLED: { label: 'اتلغى', tone: 'cancelled' },
  EXPIRED: { label: 'انتهى البحث', tone: 'cancelled' },
};
