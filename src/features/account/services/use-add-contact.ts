import { contactsKey, postContact } from '@/entities/account/api/account-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useAddContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postContact,
    onSuccess: () => qc.invalidateQueries({ queryKey: contactsKey }),
  });
}
