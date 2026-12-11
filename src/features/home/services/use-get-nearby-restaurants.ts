import { getNearbyRestaurants } from '@/entities/home/api/home-api';
import { useQuery } from '@tanstack/react-query';

export function useGetNearbyRestaurants(
  coordinates: { latitude: number; longitude: number } | undefined
) {
  const restaurantsQuery = useQuery({
    queryKey: ['restaurants', 'nearby', coordinates],
    queryFn: () => getNearbyRestaurants(coordinates!),
    enabled: !!coordinates,
  });

  return restaurantsQuery;
}
