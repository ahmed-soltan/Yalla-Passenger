import type { IconName } from '@/features/home/constants/home-data';

// The values of the `type` URL param. They match the service ids, and are sent to
// the backend as `category` (GET /v1/stores?category=supermarkets).
export type StoreTypeId = 'restaurants' | 'supermarkets' | 'pharmacies' | 'produce' | 'bakery' ;

export type StoreTypeConfig = {
  title: string;
  searchPlaceholder: string;
  emptyTitle: string;
  icon: IconName;
  tint: string; // fallback image background
};

export type ApiStore = {
  id: string;
  name: string;
  category: string;
  cuisine: string | null;
  rating: number | null;
  ratingCount: number | null;
  imageUrl: string | null;
  isOpen: boolean;
  badge: string | null;
  distanceMeters: number;
  // ETA bounds from the API are seconds.
  etaMin: number;
  etaMax: number;
  // Delivery fees from the API are piastres.
  deliveryFee: number;
  freeDelivery: boolean;
};

export type Coords = { lat: number; lng: number };

export const storeTypes: Record<StoreTypeId, StoreTypeConfig> = {
  restaurants: {
    title: 'مطاعم',
    searchPlaceholder: 'دوّر على مطعم أو أكلة',
    emptyTitle: 'مفيش مطاعم',
    icon: 'restaurant-outline',
    tint: '#F8E3D6',
  },
  supermarkets: {
    title: 'سوبر ماركت',
    searchPlaceholder: 'دوّر على سوبر ماركت',
    emptyTitle: 'مفيش سوبر ماركت',
    icon: 'cart-outline',
    tint: '#DCEBE8',
  },
  pharmacies: {
    title: 'صيدليات',
    searchPlaceholder: 'دوّر على صيدلية',
    emptyTitle: 'مفيش صيدليات',
    icon: 'medkit-outline',
    tint: '#E4E9F4',
  },
  produce: {
    title: 'خضار وفاكهة',
    searchPlaceholder: 'دوّر على محل خضار وفاكهة',
    emptyTitle: 'مفيش محلات خضار وفاكهة',
    icon: 'leaf-outline',
    tint: '#E1EFD9',
  },
  bakery: {
    title: 'مخبوزات',
    searchPlaceholder: 'دوّر على مخبز أو حلواني',
    emptyTitle: 'مفيش مخابز',
    icon: 'cafe-outline',
    tint: '#F4E8CF',
  },
};

export function parseStoreType(value: string | string[] | undefined): StoreTypeId | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v in storeTypes ? (v as StoreTypeId) : null;
}

const arabicNumber = new Intl.NumberFormat('ar-EG');

export function formatEta(minSeconds: number, maxSeconds: number) {
  const minMinutes = Math.ceil(minSeconds / 60);
  const maxMinutes = Math.ceil(maxSeconds / 60);
  return `${arabicNumber.format(minMinutes)} إلى ${arabicNumber.format(maxMinutes)} دقيقة`;
}

export function formatFee(piastres: number) {
  return `التوصيل ${arabicNumber.format(piastres / 100)} ج.م`;
}

// The card's info line: "٢٥ إلى ٣٥ دقيقة، توصيل مجاني"
export function storeInfoLine(s: ApiStore) {
  return `${formatEta(s.etaMin, s.etaMax)}، ${s.freeDelivery ? 'توصيل مجاني' : formatFee(s.deliveryFee)}`;
}

export function formatRating(r: number | null) {
  return r == null ? '' : arabicNumber.format(Math.round(r * 10) / 10);
}