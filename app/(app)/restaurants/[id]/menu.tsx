import { useLocalSearchParams } from 'expo-router';

import { RestaurantMenuPage } from '@/features/restaurant-menu/ui/restaurant-menu-page';

export default function RestaurantMenuRoute() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  return <RestaurantMenuPage restaurantId={id} name={name} />;
}
