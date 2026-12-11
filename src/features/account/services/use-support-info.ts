// ---------- Support and account deletion ----------

import { SupportInfo } from '@/entities/account/model/account-types';
import { request } from '@/shared/api/client';
import { useQuery } from '@tanstack/react-query';

const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useSupportInfo() {
  return useQuery({
    queryKey: ['support-info'],
    queryFn: (): Promise<SupportInfo> =>
      USE_MOCK
        ? wait(200).then(() => ({
            phone: '19999',
            whatsapp: '201000000000',
            hours: 'يوميًا من ٩ الصبح لـ ١٢ بالليل',
          }))
        : request<SupportInfo>({ method: 'GET', url: '/support-info' }),
    staleTime: 60 * 60_000,
  });
}
