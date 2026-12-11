// features/restaurant-menu/services/use-restaurant-menu.ts
import { useQuery } from '@tanstack/react-query';

import { getRestaurantMenu } from '@/entities/restaurant-menu/api/restaurant-menu-api';

export function useRestaurantMenu(restaurantId: string) {
  return useQuery({
    queryKey: ['restaurant', 'menu', restaurantId],
    queryFn: () => getRestaurantMenu(restaurantId),
    enabled: restaurantId.length > 0,
    staleTime: 2 * 60_000,
  });
}
