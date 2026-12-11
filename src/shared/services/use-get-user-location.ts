import { useQuery } from '@tanstack/react-query';
import { getPassengerLocation } from '../lib/get-user-location';

export function useGetUserLocation() {
  const query = useQuery({
    queryKey: ['user-location'],
    queryFn: async () => {
      const { latitude, longitude, address } = await getPassengerLocation();
      return { latitude, longitude, address };
    },
  });

  return query;
}
