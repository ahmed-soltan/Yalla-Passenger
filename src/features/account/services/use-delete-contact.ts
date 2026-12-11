import { contactsKey, removeContact } from '@/entities/account/api/account-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useDeleteContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: removeContact,
    onSuccess: () => qc.invalidateQueries({ queryKey: contactsKey }),
  });
}
