import { request } from '@/shared/api/client';
import type {
  CreateOrderInput,
  DeliveryQuote,
  LatLng,
  PlaceSuggestion,
  ResolvedPlace,
  ReverseGeocode,
  StoreDetails,
} from '@/entities/store-order/model/store-order-types';
import type { StoreTypeId } from '@/entities/stores/model/store-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Mock data (remove when the backend is ready) ----------

function mockStore(id: string): StoreDetails {
  const category = (id.split('-')[0] as StoreTypeId) || 'restaurants';
  return {
    id,
    name:
      category === 'supermarkets'
        ? 'أسواق الأمل'
        : category === 'pharmacies'
          ? 'صيدلية الشفاء'
          : 'ركن البرجر',
    category,
    cuisine:
      category === 'supermarkets'
        ? 'بقالة وسوبر ماركت'
        : category === 'pharmacies'
          ? 'أدوية ومستلزمات'
          : 'برجر، سندوتشات',
    rating: 4.7,
    ratingCount: 180,
    imageUrl: null,
    isOpen: true,
    statusText: 'بيقفل الساعة ١١ م',
    badge: null,
    address: 'شارع الجمهورية، شبين الكوم',
    location: { lat: 30.5632, lng: 31.0087 },
    phone: '0482345678',
    prepMinutes: 15,
    distanceMeters: 1800,
    hasMenu: category === 'restaurants' && id === 'restaurants-0',
  };
}

const MOCK_PLACES: PlaceSuggestion[] = [
  { placeId: 'p1', primary: 'جامعة المنوفية', secondary: 'شبين الكوم، المنوفية' },
  { placeId: 'p2', primary: 'محطة قطار شبين الكوم', secondary: 'شبين الكوم، المنوفية' },
  { placeId: 'p3', primary: 'شارع الجلاء', secondary: 'شبين الكوم، المنوفية' },
  { placeId: 'p4', primary: 'مستشفى شبين الكوم التعليمي', secondary: 'شبين الكوم، المنوفية' },
  { placeId: 'p5', primary: 'ميدان الساعة', secondary: 'شبين الكوم، المنوفية' },
];

// ---------- Fetchers ----------

export function fetchStoreDetails(id: string, coords?: LatLng | null): Promise<StoreDetails> {
  if (USE_MOCK) return wait(400).then(() => mockStore(id));
  return request<StoreDetails>({
    method: 'GET',
    url: `/stores/${id}`,
    params: coords ? { lat: coords.lat, lng: coords.lng } : undefined,
  });
}

export async function fetchPlaceSuggestions(
  q: string,
  coords: LatLng | null,
  sessionToken: string
): Promise<PlaceSuggestion[]> {
  if (USE_MOCK) {
    await wait(300);
    return MOCK_PLACES.filter((p) => p.primary.includes(q) || (p.secondary ?? '').includes(q));
  }
  const data = await request<{ items: PlaceSuggestion[] }>({
    method: 'GET',
    url: '/places/autocomplete',
    params: { q, lat: coords?.lat, lng: coords?.lng },
  });
  return data.items;
}

export async function resolvePlace(placeId: string, sessionToken: string): Promise<ResolvedPlace> {
  if (USE_MOCK) {
    await wait(300);
    const p = MOCK_PLACES.find((x) => x.placeId === placeId);
    return { label: p?.primary ?? 'عنوان محدد', location: { lat: 30.5587, lng: 31.0142 } };
  }
  return request<ResolvedPlace>({
    method: 'GET',
    url: `/places/${placeId}`,
    params: { sessionToken },
  });
}

export function fetchReverse(c: LatLng): Promise<ReverseGeocode> {
  if (USE_MOCK)
    return wait(300).then(() => ({
      label: 'شارع الوسطاني',
      formatted: 'شارع الوسطاني، شبين الكوم، المنوفية',
    }));
  return request<ReverseGeocode>({
    method: 'GET',
    url: '/geo/reverse',
    params: { lat: c.lat, lng: c.lng },
  });
}

export function fetchQuote(storeId: string, dest: LatLng): Promise<DeliveryQuote> {
  if (USE_MOCK) {
    return wait(350).then(() => ({
      deliveryFeePiastres: 1500,
      freeDelivery: false,
      etaMin: 25,
      etaMax: 35,
      distanceMeters: 2100,
    }));
  }
  return request<DeliveryQuote>({
    method: 'GET',
    url: '/orders/store/quote',
    params: { storeId, destLat: dest.lat, destLng: dest.lng },
  });
}

export function fetchCustomPlaceQuote(pickup: LatLng, dest: LatLng): Promise<DeliveryQuote> {
  if (USE_MOCK) {
    return wait(350).then(() => ({
      deliveryFeePiastres: 1500,
      freeDelivery: false,
      etaMin: 25,
      etaMax: 35,
      distanceMeters: 2100,
    }));
  }
  return request<DeliveryQuote>({
    method: 'GET',
    url: '/orders/store/quote',
    params: {
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      destLat: dest.lat,
      destLng: dest.lng,
    },
  });
}

export function postOrder(
  input: CreateOrderInput,
  idempotencyKey: string
): Promise<{ orderId: string }> {
  if (USE_MOCK) return wait(700).then(() => ({ orderId: 'dev-order-1' }));
  return request<{ orderId: string }>({
    method: 'POST',
    url: '/orders/store',
    data: { ...input, idempotencyKey },
  });
}
