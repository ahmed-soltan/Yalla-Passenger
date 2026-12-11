import { placesKey, removePlace } from '@/entities/account/api/account-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useDeletePlace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: removePlace,
    onSuccess: () => qc.invalidateQueries({ queryKey: placesKey }),
  });
}
