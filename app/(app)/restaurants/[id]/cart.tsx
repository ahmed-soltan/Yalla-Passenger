import { useLocalSearchParams } from 'expo-router';

import { RestaurantCartPage } from '@/features/restaurant-cart/ui/restaurant-cart-page';

export default function RestaurantCartRoute() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  return <RestaurantCartPage restaurantId={id} name={name} />;
}
