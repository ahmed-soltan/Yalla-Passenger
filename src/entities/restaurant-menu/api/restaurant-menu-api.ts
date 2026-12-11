// entities/restaurant-menu/api/restaurant-menu-api.ts
import { request } from '@/shared/api/client';
import type { RestaurantMenu } from '../model/restaurant-menu-types';
import { MOCK_MENU } from './restaurant-menu-mock';

export const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getRestaurantMenu(restaurantId: string): Promise<RestaurantMenu> {
  if (USE_MOCK) {
    await wait(400);
    return { ...MOCK_MENU, restaurantId };
  }
  return request<RestaurantMenu>({ method: 'GET', url: `/restaurants/${restaurantId}/menu` });
}
