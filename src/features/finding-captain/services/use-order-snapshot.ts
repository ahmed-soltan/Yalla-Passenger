import { useQuery } from '@tanstack/react-query';

import { fetchOrder } from '@/entities/finding-captain/api/finding-captain-api';

export function useOrderSnapshot(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id),
    refetchInterval: (q) => (q.state.data?.status === 'SEARCHING' ? 3000 : false),
  });
}
