import type { ApiStore, StoreTypeId } from '@/entities/stores/model/store-types';
import { request } from '@/shared/api/client';

export type StoreSort = 'distance' | 'rating' | 'eta';

export type StoreQuery = {
  type: StoreTypeId | null; // null searches every category (the Home search screen)
  coords: { lat: number; lng: number };
  sort: StoreSort;
  openNow: boolean;
  freeDelivery: boolean;
  q: string;
};

type Page = { items: ApiStore[]; nextCursor: string | null };
const PAGE_SIZE = 6;

// ---------- Mock data (remove when the backend is ready) ----------

const MOCK: Record<StoreTypeId, { names: string[]; tags: string[] }> = {
  restaurants: {
    names: [
      'ركن البرجر',
      'كشري الركن',
      'مشويات النيل',
      'حلويات السلة',
      'بيتزا الواحة',
      'فطاطري المنوفية',
      'سندوتشات الحارة',
      'مطعم السلطان',
    ],
    tags: [
      'برجر، سندوتشات',
      'أكل مصري',
      'مشويات',
      'حلويات، قهوة',
      'بيتزا، مكرونة',
      'فطائر',
      'سندوتشات',
      'مأكولات شرقية',
    ],
  },
  supermarkets: {
    names: [
      'أسواق الأمل',
      'سوبر ماركت النور',
      'هايبر السلام',
      'أولاد رجب',
      'ماركت البركة',
      'الجمعية الاستهلاكية',
      'سوبر ماركت الصفا',
    ],
    tags: ['بقالة وسوبر ماركت'],
  },
  pharmacies: {
    names: [
      'صيدلية الشفاء',
      'صيدلية الحياة',
      'صيدلية النور',
      'صيدلية المنوفية',
      'صيدلية السلام',
      'صيدلية الأمل',
    ],
    tags: ['أدوية ومستلزمات'],
  },
  produce: {
    names: ['خضار وفاكهة الريف', 'سوق الخير', 'مزارع المنوفية', 'خضار أبو علي', 'فاكهة الدلتا'],
    tags: ['خضار وفاكهة طازة'],
  },
  bakery: {
    names: ['مخبز الفرن البلدي', 'حلواني الشرق', 'مخبوزات الصباح', 'فطائر الدلتا', 'مخبز الأمل'],
    tags: ['عيش وحلويات'],
  },
};

function mockAll(type: StoreTypeId): ApiStore[] {
  const { names, tags } = MOCK[type];
  return names.map((name, i) => {
    const fee = i % 2 ? 0 : 1200 + i * 300;
    return {
      id: `${type}-${i}`,
      name,
      category: type,
      cuisine: tags[i % tags.length],
      rating: Math.round((4.2 + ((i * 7) % 8) / 10) * 10) / 10,
      ratingCount: 60 + i * 47,
      imageUrl: null,
      isOpen: i % 5 !== 3,
      badge: type === 'pharmacies' && i === 0 ? '٢٤ ساعة' : null,
      distanceMeters: 600 + i * 750,
      etaMin: (15 + i * 4) * 60,
      etaMax: (25 + i * 4) * 60,
      deliveryFee: fee,
      freeDelivery: fee === 0,
    };
  });
}

export async function fetchStores(query: StoreQuery, cursor: string | null, limit: number): Promise<Page> {
  if (!__DEV__) {
    return request<Page>({
      method: 'GET',
      url: '/stores',
      params: {
        category: query.type ?? undefined,
        lat: query.coords.lat,
        lng: query.coords.lng,
        sort: query.sort,
        open: query.openNow || undefined,
        freeDelivery: query.freeDelivery || undefined,
        q: query.q || undefined,
        cursor: cursor ?? undefined,
        limit,
      },
    });
  }

  await new Promise((r) => setTimeout(r, 450));

  let items = query.type
    ? mockAll(query.type)
    : (Object.keys(MOCK) as StoreTypeId[]).flatMap((t) => mockAll(t));

  // Search matches the name and the cuisine or tags, so "برجر" finds a burger place by what it sells.
  if (query.q)
    items = items.filter((s) => s.name.includes(query.q) || (s.cuisine ?? '').includes(query.q));
  if (query.openNow) items = items.filter((s) => s.isOpen);
  if (query.freeDelivery) items = items.filter((s) => s.freeDelivery);

  const by = {
    distance: (a: ApiStore, b: ApiStore) => a.distanceMeters - b.distanceMeters,
    rating: (a: ApiStore, b: ApiStore) => (b.rating ?? 0) - (a.rating ?? 0),
    eta: (a: ApiStore, b: ApiStore) => a.etaMin - b.etaMin,
  }[query.sort];
  items = [...items].sort(by);

  const start = cursor ? Number(cursor) : 0;
  const next = start + PAGE_SIZE;
  return { items: items.slice(start, next), nextCursor: next < items.length ? String(next) : null };
}
