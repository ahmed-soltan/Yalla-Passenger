// features/tracking/services/share-api.ts
import { useMutation } from '@tanstack/react-query';

import { request } from '@/shared/api/client';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// POST /orders/:id/share-link
// Returns a public link that shows only the captain's position and the ETA, until the order ends.
export function useCreateShareLink(orderId: string) {
  return useMutation({
    mutationFn: (): Promise<{ url: string }> =>
      USE_MOCK
        ? wait(300).then(() => ({ url: `https://yalla.app/t/${orderId}` }))
        : request<{ url: string }>({ method: 'POST', url: `/orders/${orderId}/share-link` }),
  });
}

// POST /orders/:id/share-contacts
// The backend sends the same link to every trusted contact and returns how many it reached.
export function useShareWithContacts(orderId: string) {
  return useMutation({
    mutationFn: (): Promise<{ sent: number }> =>
      USE_MOCK
        ? wait(400).then(() => ({ sent: 2 }))
        : request<{ sent: number }>({ method: 'POST', url: `/orders/${orderId}/share-contacts` }),
  });
}
