import { useQuery } from '@tanstack/react-query';

import { fetchOrderDetails } from '@/entities/order-details/api/order-details-api';

export function useOrderDetails(id: string) {
  return useQuery({
    queryKey: ['order-details', id],
    queryFn: () => fetchOrderDetails(id),
  });
}
