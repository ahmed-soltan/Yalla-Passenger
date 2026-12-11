import { request } from '@/shared/api/client';
import type { RatingContext, RatingInput } from '@/entities/rating/model/rating-types';
import { MOCK_SERVICE_TYPE } from '@/entities/tracking/model/mock-service-type';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function fetchContext(orderId: string): Promise<RatingContext> {
  if (USE_MOCK) {
    return wait(300).then(() => ({
      orderId,
      serviceType: MOCK_SERVICE_TYPE,
      captain: { name: 'محمود حسن', vehicle: 'تويوتا كورولا، أبيض' },
      amount: 1500,
      alreadyRated: false,
      vehicleType: 'CAR',
      rating: null,
      tippingEnabled: true,
      tipOptions: [500, 1000, 2000],
    }));
  }
  return request<RatingContext>({ method: 'GET', url: `/orders/${orderId}/rating-context` });
}

export function postRating(orderId: string, input: RatingInput): Promise<void> {
  if (USE_MOCK) return wait(600) as Promise<void>;
  return request<void>({ method: 'POST', url: `/orders/${orderId}/rating`, data: input });
}
