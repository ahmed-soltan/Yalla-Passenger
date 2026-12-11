import { useMutation } from '@tanstack/react-query';

import { completePassengerProfile } from '@/entities/user/api/user-api';

export function useCompletePassengerProfile() {
  return useMutation({
    mutationFn: completePassengerProfile,
  });
}
