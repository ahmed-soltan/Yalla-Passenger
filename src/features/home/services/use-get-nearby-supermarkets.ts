import { getNearbySupermarkets } from '@/entities/home/api/home-api';
import { useQuery } from '@tanstack/react-query';

export function useGetNearbySupermarkets(
  coordinates: { latitude: number; longitude: number } | undefined
) {
  const supermarketsQuery = useQuery({
    queryKey: ['supermarkets', 'nearby', coordinates],
    queryFn: () => getNearbySupermarkets(coordinates!),
    enabled: !!coordinates,
  });

  return supermarketsQuery;
}
