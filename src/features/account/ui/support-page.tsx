// features/account/ui/support-page.tsx
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  SectionTitle,
  SettingsGroup,
  SettingsRow,
  ThemedText,
  TopBar,
} from '@/features/account/ui/account-components';
import { BRAND } from '@/shared/config/theme';
import { useSupportInfo } from '../services/use-support-info';

const route = (path: string) => path as never;

// Static for now. Move to the backend when the list needs to change without an app release.
const FAQS = [
  {
    q: 'إزاي ألغي الطلب؟',
    a: 'تقدر تلغي من شاشة تتبع الطلب طول ما الكابتن لسه ماوصلش للمحل أو لمكان الاستلام.',
  },
  {
    q: 'إزاي أدفع؟',
    a: 'الدفع كاش للكابتن. في المشاوير بتدفع في آخر الرحلة. وفي الطلبات من المحلات بتدفع تمن المنتجات حسب الفاتورة اللي الكابتن هيورهالك، غير رسوم التوصيل.',
  },
  {
    q: 'الكابتن اتأخر، أعمل إيه؟',
    a: 'افتح الطلب من طلباتي واضغط "محتاج مساعدة في الطلب ده". أو كلّم الكابتن من شاشة التتبع.',
  },
  {
    q: 'نسيت حاجة في العربية',
    a: 'افتح الرحلة من طلباتي، واختار "محتاج مساعدة" ثم "نسيت حاجة في العربية"، وهنساعدك توصل للكابتن.',
  },
  { q: 'إزاي أغيّر رقم الموبايل؟', a: 'رقم الموبايل هو هوية حسابك، فكلّم الدعم وهنساعدك تغيّره.' },
  { q: 'إزاي أمسح حسابي؟', a: 'من الإعدادات اختار "حذف الحساب".' },
];

function ContactButton({
  icon,
  label,
  onPress,
}: {
  icon: 'call' | 'logo-whatsapp';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-[52px] flex-1 flex-row-reverse items-center justify-center gap-2 rounded-xl active:opacity-80"
      style={{ backgroundColor: BRAND.primary }}>
      <Ionicons name={icon} size={20} color={BRAND.onPrimary} />
      <ThemedText color={BRAND.onPrimary} className="text-[15px] font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function SupportPage() {
  const router = useRouter();
  const info = useSupportInfo();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/account'));
  const phone = info.data?.phone;
  const whatsapp = info.data?.whatsapp;

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <TopBar title="المساعدة والدعم" onBack={goBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}>
        {phone || whatsapp ? (
          <View className="mx-5 mt-2">
            <View className="flex-row-reverse gap-2">
              {phone ? (
                <ContactButton
                  icon="call"
                  label="اتصل بينا"
                  onPress={() => Linking.openURL(`tel:${phone}`)}
                />
              ) : null}
              {whatsapp ? (
                <ContactButton
                  icon="logo-whatsapp"
                  label="واتساب"
                  onPress={() => Linking.openURL(`https://wa.me/${whatsapp}`)}
                />
              ) : null}
            </View>
            {info.data?.hours ? (
              <ThemedText color={BRAND.muted} className="mt-2 text-center text-xs">
                متاحين {info.data.hours}
              </ThemedText>
            ) : null}
          </View>
        ) : null}

        <SectionTitle>مشكلة في طلب؟</SectionTitle>
        <SettingsGroup>
          <SettingsRow
            icon="receipt-outline"
            label="افتح طلباتي"
            hint="اختار الطلب واضغط محتاج مساعدة"
            last
            onPress={() => router.push(route('/(app)/(tabs)/orders'))}
          />
        </SettingsGroup>

        <SectionTitle>أسئلة بتتكرر</SectionTitle>
        <View
          className="mx-5 overflow-hidden rounded-[20px]"
          style={{ backgroundColor: BRAND.surface, borderWidth: 1, borderColor: BRAND.line }}>
          {FAQS.map((f, i) => {
            const open = openIndex === i;
            return (
              <View
                key={f.q}
                style={{
                  borderBottomWidth: i === FAQS.length - 1 ? 0 : 1,
                  borderBottomColor: BRAND.line,
                }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  onPress={() => setOpenIndex(open ? null : i)}
                  className="min-h-[54px] flex-row-reverse items-center gap-3 px-4 py-3 active:opacity-70">
                  <ThemedText className="flex-1 text-right text-[15px] font-bold">{f.q}</ThemedText>
                  <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={BRAND.muted}
                  />
                </Pressable>
                {open ? (
                  <ThemedText
                    color={BRAND.muted}
                    className="px-4 pb-4 text-right text-[14px] leading-6">
                    {f.a}
                  </ThemedText>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
