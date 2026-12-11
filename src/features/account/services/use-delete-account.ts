// features/account/services/use-delete-account.ts
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/shared/hooks/auth-store';
import { unregisterPushToken } from '@/features/notifications/services/push-service';
import { request } from '@/shared/api/client';
import { useAppAlert } from '@/shared/ui/alert';

const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const useDeleteAccount = () => {
  return useMutation({
    mutationFn: (): Promise<void> =>
      USE_MOCK
        ? (wait(600) as Promise<void>)
        : request<void>({ method: 'DELETE', url: '/auth/me' }),
  });
};

// One confirm-then-delete flow, used by both the Account and Settings screens.
export function useDeleteAccountFlow() {
  const router = useRouter();
  const qc = useQueryClient();
  const signOut = useAuthStore((s) => s.signOut);
  const del = useDeleteAccount();
  const { show } = useAppAlert();

  const confirmDelete = () =>
    show('تمسح حسابك؟', 'هنمسح بياناتك وأماكنك المحفوظة. مش هتقدر ترجّع الحساب بعد كده.', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'امسح الحساب',
        style: 'destructive',
        onPress: () =>
          del.mutate(undefined, {
            onSuccess: async () => {
              await unregisterPushToken().catch(() => {});
              await signOut();
              qc.clear();
              router.replace('/' as never);
            },
            onError: () =>
              show(
                'تعذر مسح الحساب',
                'لو عندك طلب شغال، استنى لحد ما يخلص وحاول تاني. أو كلّم الدعم.'
              ),
          }),
      },
    ]);

  return { confirmDelete, deleting: del.isPending };
}
