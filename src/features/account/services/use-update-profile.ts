import { patchProfile } from '@/entities/account/api/account-api';
import { currentUserKey } from '@/shared/services/use-current-user';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: patchProfile,
    onSuccess: (user) => qc.setQueryData(currentUserKey, user),
  });
}
