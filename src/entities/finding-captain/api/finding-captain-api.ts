import { request } from '@/shared/api/client';
import { MOCK_SERVICE_TYPE } from '@/entities/tracking/model/mock-service-type';
import type { OrderSnapshot } from '@/entities/finding-captain/model/find-captain-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Mock: a captain accepts after about 8 seconds ----------

const mockStartedAt: Record<string, number> = {};
let mockCancelled = new Set<string>();

function mockOrder(id: string): OrderSnapshot {
  mockStartedAt[id] ??= Date.now();
  const elapsed = Date.now() - mockStartedAt[id];
  return {
    id,
    serviceType: MOCK_SERVICE_TYPE,
    status: mockCancelled.has(id) ? 'CANCELLED' : elapsed > 8000 ? 'ACCEPTED' : 'SEARCHING',
    createdAt: new Date(mockStartedAt[id]).toISOString(),
    pickup: { label: 'أسواق الأمل', location: { lat: 30.5632, lng: 31.0087 } },
    destination: { label: 'شارع الوسطاني', location: { lat: 30.5587, lng: 31.0142 } },
    amountPiastres: 1500,
  };
}

// ---------- Fetchers ----------

export function fetchOrder(id: string): Promise<OrderSnapshot> {
  if (USE_MOCK) return wait(250).then(() => mockOrder(id));
  return request<OrderSnapshot>({ method: 'GET', url: `/orders/${id}` });
}

export function cancelOrder(id: string): Promise<void> {
  if (USE_MOCK) {
    mockCancelled = new Set(mockCancelled).add(id);
    return wait(400) as Promise<void>;
  }
  return request<void>({ method: 'POST', url: `/orders/${id}/cancel` });
}

export function retrySearch(id: string): Promise<void> {
  if (USE_MOCK) {
    mockStartedAt[id] = Date.now();
    return wait(400) as Promise<void>;
  }
  return request<void>({ method: 'POST', url: `/orders/${id}/retry-search` });
}
