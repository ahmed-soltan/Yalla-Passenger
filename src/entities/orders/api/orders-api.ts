import { mockActivity, type ActivityItem } from '@/entities/orders/model/orders-data';
import { request } from '@/shared/api/client';

export type ActivityScope = 'active' | 'past';

const isActive = (s: ActivityItem['status']) =>
  ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'IN_PROGRESS'].includes(s);

export async function fetchActivity(scope: ActivityScope): Promise<ActivityItem[]> {
  if (__DEV__) {
    await new Promise((r) => setTimeout(r, 400));
    return mockActivity.filter((i) =>
      scope === 'active' ? isActive(i.status) : !isActive(i.status)
    );
  }

  const response = await request<{ items: ActivityItem[] }>({
    method: 'GET',
    url: '/orders',
    params: { scope, limit: 50 },
  });
  return response.items;
}
