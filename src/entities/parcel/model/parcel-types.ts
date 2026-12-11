// features/parcel/model/parcel-types.ts
import type { LatLng } from '@/entities/store-order/model/store-order-types';
import type { VehicleType } from '@/entities/ride/model/ride-types';

export type PackageType = 'DOCUMENTS' | 'CLOTHES' | 'ELECTRONICS' | 'FOOD' | 'OTHER';
export type PackageSize = 'SMALL' | 'MEDIUM' | 'LARGE';
// Who pays the shipping fee, in cash: the sender when the captain collects the parcel,
// or the receiver when the captain hands it over.
export type Payer = 'SENDER' | 'RECEIVER';

export const packageTypes: { id: PackageType; label: string }[] = [
  { id: 'DOCUMENTS', label: 'مستندات' },
  { id: 'CLOTHES', label: 'ملابس' },
  { id: 'ELECTRONICS', label: 'إلكترونيات' },
  { id: 'FOOD', label: 'أكل' },
  { id: 'OTHER', label: 'حاجة تانية' },
];

export const packageSizes: { id: PackageSize; label: string; hint: string }[] = [
  { id: 'SMALL', label: 'صغير', hint: 'زي مستند أو موبايل' },
  { id: 'MEDIUM', label: 'متوسط', hint: 'زي علبة أحذية' },
  { id: 'LARGE', label: 'كبير', hint: 'محتاج عربية' },
];

export const payerOptions: { id: Payer; label: string; hint: string }[] = [
  { id: 'SENDER', label: 'أنا، عند الاستلام', hint: 'بتدفع للكابتن كاش لما يستلم الطرد منك' },
  {
    id: 'RECEIVER',
    label: 'المستلم، عند التسليم',
    hint: 'المستلم بيدفع للكابتن كاش لما يستلم الطرد',
  },
];

// GET /orders/quote?serviceType=PARCEL&pickupLat&pickupLng&destLat&destLng&packageSize=
export type ParcelQuote = {
  shippingFeePiastres: number;
  etaMin: number;
  etaMax: number;
  distanceMeters: number;
  vehicleType: VehicleType; // the backend picks it from the size
};

// POST /orders
export type CreateParcelInput = {
  serviceType: 'PARCEL';
  pickup: { label: string; location: LatLng };
  destination: { label: string; location: LatLng };
  sender: { name: string; phone: string };
  receiver: { name: string; phone: string };
  package: {
    type: PackageType;
    size: PackageSize;
    description?: string;
    quantity: number;
    isFragile: boolean;
    declaredValuePiastres?: number;
  };
  paidBy: Payer;
  payments: [{ purpose: 'SERVICE_FEE'; method: 'CASH' }];
  deliveryNotes?: string;
};

// Egyptian mobile numbers: 010, 011, 012, 015 followed by 8 digits.
export const PHONE_RE = /^01[0125]\d{8}$/;
export const normalizePhone = (v: string) =>
  v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '');
