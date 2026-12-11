import { getNearbyPharmacies } from '@/entities/home/api/home-api';
import { useQuery } from '@tanstack/react-query';

export function useGetNearbyPharmacies(
  coordinates: { latitude: number; longitude: number } | undefined
) {
  const pharmaciesQuery = useQuery({
    queryKey: ['pharmacies', 'nearby', coordinates],
    queryFn: () => getNearbyPharmacies(coordinates!),
    enabled: !!coordinates,
  });

  return pharmaciesQuery;
}
