// features/account/services/use-current-user.ts
// If you already have a hook or store field for the signed-in passenger, use that instead.
import { fetchCurrentUser } from '@/entities/user/api/user-api';
import { useQuery } from '@tanstack/react-query';

// Adjust to the real path of the auth service file you pasted.

export const currentUserKey = ['current-user'] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60_000,
  });
}
