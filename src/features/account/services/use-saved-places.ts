import { fetchPlaces, placesKey } from '@/entities/account/api/account-api';
import { useQuery } from '@tanstack/react-query';

export function useSavedPlaces() {
  return useQuery({ queryKey: placesKey, queryFn: fetchPlaces, staleTime: 5 * 60_000 });
}
