import { contactsKey, fetchContacts } from '@/entities/account/api/account-api';
import { useQuery } from '@tanstack/react-query';

export function useTrustedContacts() {
  return useQuery({ queryKey: contactsKey, queryFn: fetchContacts });
}
