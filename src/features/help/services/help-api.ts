// features/help/services/help-api.ts
import { useMutation, useQuery } from '@tanstack/react-query';

import { request } from '@/shared/api/client';
import type {
  HelpContext,
  HelpIssue,
  HelpRequestInput,
  HelpRequestResult,
  ServiceType,
} from '@/features/help/model/help-types';

// Set to false to call the real backend while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Mock: change these two values to preview the other cases ----------

const MOCK_SERVICE_TYPE: ServiceType = 'PARCEL';
const MOCK_ACTIVE = false;

const issue = (
  id: string,
  label: string,
  hint: string | null = null,
  detailsRequired = true
): HelpIssue => ({ id, label, hint, detailsRequired });

const MOCK_ISSUES: Record<ServiceType, { active: HelpIssue[]; done: HelpIssue[] }> = {
  RIDE: {
    active: [
      issue('late', 'الكابتن اتأخر'),
      issue('not-moving', 'الكابتن مش جاي ناحيتي'),
      issue('change-destination', 'عايز أغير الوجهة', null, false),
      issue('unsafe', 'حاسس إني مش آمن'),
    ],
    done: [
      issue('wrong-fare', 'اتحاسبت غلط'),
      issue('lost-item', 'نسيت حاجة في العربية', 'هنساعدك توصل للكابتن'),
      issue('rude', 'الكابتن مش محترم'),
      issue('unsafe-driving', 'قيادة مش آمنة'),
      issue('wrong-route', 'المسار كان غلط'),
    ],
  },
  STORE_DELIVERY: {
    active: [
      issue('late', 'الكابتن اتأخر'),
      issue('change-items', 'عايز أغيّر في الطلب'),
      issue('no-answer', 'الكابتن مش بيرد'),
      issue('out-of-stock', 'سألني عن صنف مش موجود'),
    ],
    done: [
      issue('missing-items', 'الطلب ناقص'),
      issue('wrong-items', 'الطلب مش زي ما طلبت'),
      issue('wrong-receipt', 'الفاتورة مش مظبوطة', 'دفعت أكتر من الفاتورة'),
      issue('rude', 'الكابتن مش محترم'),
      issue('late-delivery', 'الطلب وصل متأخر'),
    ],
  },
  PARCEL: {
    active: [
      issue('late', 'الكابتن اتأخر'),
      issue('change-recipient', 'عايز أغير عنوان المستلم'),
      issue('recipient-unreachable', 'المستلم مش بيرد'),
    ],
    done: [
      issue('damaged', 'الطرد وصل متضرر'),
      issue('not-delivered', 'الطرد ماوصلش'),
      issue('wrong-person', 'اتسلّم لشخص غلط'),
      issue('wrong-fee', 'رسوم الشحن غلط'),
    ],
  },
};

function fetchHelp(orderId: string): Promise<HelpContext> {
  if (USE_MOCK) {
    return wait(300).then(() => ({
      orderId,
      orderNumber: 'YL-10482',
      serviceType: MOCK_SERVICE_TYPE,
      title: 'أسواق الأمل',
      createdAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
      statusLabel: MOCK_ACTIVE ? 'الكابتن في الطريق' : 'تم',
      isActive: MOCK_ACTIVE,
      captainPhone: MOCK_ACTIVE ? '01012345678' : null,
      supportPhone: '19999',
      issues: MOCK_ISSUES[MOCK_SERVICE_TYPE][MOCK_ACTIVE ? 'active' : 'done'],
    }));
  }
  return request<HelpContext>({ method: 'GET', url: `/orders/${orderId}/help` });
}

function postHelpRequest(orderId: string, input: HelpRequestInput): Promise<HelpRequestResult> {
  if (USE_MOCK) return wait(700).then(() => ({ ticketNumber: 'HLP-20931' }));
  return request<HelpRequestResult>({
    method: 'POST',
    url: `/orders/${orderId}/help-requests`,
    data: input,
  });
}

export function useHelpContext(orderId: string) {
  return useQuery({ queryKey: ['order-help', orderId], queryFn: () => fetchHelp(orderId) });
}

export function useSendHelpRequest(orderId: string) {
  return useMutation({ mutationFn: (input: HelpRequestInput) => postHelpRequest(orderId, input) });
}
