// features/tracking/ui/share-trip-button.tsx
import { Pressable, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/features/account/ui/account-components';
import { serviceCopy, ServiceType } from '@/entities/tracking/model/service-config';
import { useTrustedContacts } from '@/features/account/services/use-trusted-contacts';
import { useCreateShareLink, useShareWithContacts } from '@/entities/tracking/api/share-api';
import { BRAND } from '@/shared/config/theme';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;

export function ShareTripButton({
  orderId,
  serviceType,
}: {
  orderId: string;
  serviceType: ServiceType;
}) {
  const router = useRouter();
  const contacts = useTrustedContacts();
  const link = useCreateShareLink(orderId);
  const toContacts = useShareWithContacts(orderId);
  const { show } = useAppAlert();

  const noun = serviceCopy[serviceType].noun;
  const count = contacts.data?.length ?? 0;
  const busy = link.isPending || toContacts.isPending;

  const shareLink = () =>
    link.mutate(undefined, {
      onSuccess: ({ url }) => Share.share({ message: `تابع ${noun} بتاعتي من يلا: ${url}` }),
      onError: () => show('تعذر إنشاء الرابط', 'حاول مرة أخرى.'),
    });

  const sendToContacts = () =>
    toContacts.mutate(undefined, {
      onSuccess: ({ sent }) =>
        show(
          'اتبعت',
          `بعتنا رابط المتابعة لـ ${new Intl.NumberFormat('ar-EG').format(sent)} من جهات الاتصال الموثوقة.`
        ),
      onError: () => show('تعذر الإرسال', 'حاول مرة أخرى.'),
    });

  const open = () =>
    show(
      `شارك ${noun} بتاعتك`,
      'اللي هيفتح الرابط هيشوف مكان الكابتن ووقت الوصول بس، لحد ما تخلص.',
      [
        count > 0
          ? {
              text: `ابعت لجهات الاتصال (${new Intl.NumberFormat('ar-EG').format(count)})`,
              onPress: sendToContacts,
            }
          : {
              text: 'ضيف جهات اتصال موثوقة',
              onPress: () => router.push(route('/(app)/trusted-contacts')),
            },
        { text: 'شارك رابط', onPress: shareLink },
        { text: 'إلغاء', style: 'cancel' },
      ]
    );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={open}
      className="mb-1 h-11 flex-row-reverse items-center justify-center gap-2 rounded-xl active:opacity-70"
      style={{ borderWidth: 1, borderColor: BRAND.line, opacity: busy ? 0.6 : 1 }}>
      <Ionicons name="share-social-outline" size={18} color={BRAND.text} />
      <ThemedText className="text-[14px] font-bold">
        {busy ? 'ثواني...' : `شارك ${noun}`}
      </ThemedText>
    </Pressable>
  );
}
