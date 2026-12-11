// entities/store-order/model/store-order-types.ts
import type { StoreTypeId } from '@/entities/stores/model/store-types';

export type LatLng = { lat: number; lng: number };

// GET /stores/:id?lat=..&lng=..   (everything the customer needs before ordering)
export type StoreDetails = {
  id: string;
  name: string;
  category: StoreTypeId;
  cuisine: string | null;
  rating: number | null;
  ratingCount: number | null;
  imageUrl: string | null;
  isOpen: boolean;
  statusText: string | null; // ready-to-show: "بيقفل الساعة ١١ م" or "بيفتح الساعة ٩ ص"
  badge: string | null; // "٢٤ ساعة"
  address: string; // store address
  location: LatLng; // pickup point
  phone: string | null;
  prepMinutes: number;
  distanceMeters: number | null; // from the customer, when lat/lng were sent
  hasMenu: boolean;
};

// GET /orders/quote?storeId=..&destLat=..&destLng=..
export type DeliveryQuote = {
  deliveryFeePiastres: number;
  freeDelivery: boolean;
  etaMin: number;
  etaMax: number;
  distanceMeters: number;
};

// GET /places/autocomplete?q=..&lat=..&lng=..&sessionToken=..
export type PlaceSuggestion = { placeId: string; primary: string; secondary: string | null };

// GET /places/:placeId?sessionToken=..
export type ResolvedPlace = { label: string; location: LatLng };

// GET /geo/reverse?lat=..&lng=..
export type ReverseGeocode = { label: string; formatted: string };

export type Destination = {
  label: string;
  subtitle: string | null;
  location: LatLng;
  source: 'current' | 'search' | 'map' | 'saved';
};

export type StoreDeliveryItem = {
  name: string;
  quantity: number;
  unit: string | null;
  notes?: string | null;
};

// POST /orders/store
type CreateOrderBase = {
  serviceType: 'STORE_DELIVERY';
  pickup: { label: string; location: LatLng };
  destination: { label: string; location: LatLng };
  storeCategory: StoreTypeId;
  items: StoreDeliveryItem[];
  customerInstructions?: string;
  attachmentFileIds?: string[];
  payments: [{ purpose: 'SERVICE_FEE' | 'GOODS'; method: 'CASH' }];
};

export type CreateOrderInput = CreateOrderBase &
  (
    | { storeId: string }
    | {
        storeId?: never;
      }
  );

// Hints shown in the order box of a STORE_DELIVERY order, per store category.
export const storeDeliveryHints: Record<StoreTypeId, { label: string; placeholder: string }> = {
  restaurants: { label: 'اكتب طلبك', placeholder: 'مثال: ٢ برجر دجاج، بطاطس كبيرة، ١ كولا' },
  supermarkets: { label: 'اكتب اللي محتاجه', placeholder: 'مثال: ٢ لتر لبن، عيش، ١ كيلو سكر' },
  pharmacies: { label: 'اكتب اسم الدوا', placeholder: 'مثال: بنادول إكسترا، فيتامين سي' },
  produce: { label: 'اكتب اللي محتاجه', placeholder: 'مثال: ٢ كيلو طماطم، ١ كيلو موز' },
  bakery: { label: 'اكتب طلبك', placeholder: 'مثال: ١٠ عيش بلدي، ٢ كرواسون' },
};

// What the customer can attach, per store category.
export const photoHints: Record<StoreTypeId, { label: string; hint: string }> = {
  restaurants: {
    label: 'صورة المنيو (اختياري)',
    hint: 'صوّر الأكلة أو المنيو عشان الكابتن يجيب بالظبط اللي تقصده.',
  },
  supermarkets: { label: 'صورة قايمة (اختياري)', hint: 'لو كاتب قايمتك على ورقة، صوّرها.' },
  pharmacies: {
    label: 'صورة الروشتة أو الدواء (اختياري)',
    hint: 'الكابتن هيشتري بالظبط اللي في الصورة. صوّر الروشتة أو علبة الدواء بوضوح.',
  },
  produce: { label: 'صورة (اختياري)', hint: 'صورة للصنف اللي عايزه لو محتاج توضح.' },
  bakery: { label: 'صورة (اختياري)', hint: 'صورة للصنف اللي عايزه لو محتاج توضح.' },
};
