// features/rating/ui/rating-page.tsx
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { serviceCopy } from '@/entities/tracking/model/service-config';
import { tagPrompt, tagsFor } from '@/entities/rating/model/rating-types';
import { useRatingContext } from '@/features/rating/services/use-rating-context';
import { useSubmitRating } from '@/features/rating/services/use-submit-rating';
import {
  ChipGroup,
  CommentBox,
  Section,
  StarRow,
  money,
} from '@/features/rating/ui/rating-components';

export function RatingPage({ orderId }: { orderId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const ctx = useRatingContext(orderId);
  const submit = useSubmitRating(orderId);

  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [tip, setTip] = useState<number | null>(null);

  const goHome = useCallback(() => router.replace('/'), [router]);
  const screen = <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />;

  // After sending, say thanks for a moment and then go home.
  const sent = submit.isSuccess;
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(goHome, 1800);
    return () => clearTimeout(t);
  }, [sent, goHome]);

  if (ctx.isPending) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: BRAND.background }}>
        {screen}
        <ActivityIndicator color={BRAND.primary} />
      </View>
    );
  }
  if (ctx.isError || !ctx.data) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
        {screen}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل التقييم"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => ctx.refetch()}
        />
      </View>
    );
  }

  const c = ctx.data;

  // ----- Thanks (just sent, or rated earlier) -----
  if (sent || c.alreadyRated) {
    return (
      <View
        className="flex-1 items-center justify-center px-8"
        style={{ backgroundColor: BRAND.background, paddingBottom: insets.bottom }}>
        {screen}
        <View
          className="h-20 w-20 items-center justify-center rounded-full"
          style={{ backgroundColor: BRAND.successBg }}>
          <Ionicons name="checkmark" size={42} color={BRAND.success} />
        </View>
        <ThemedText className="mt-5 text-center text-2xl font-bold">
          {sent ? 'شكرًا على تقييمك' : 'تم تقييم الطلب قبل كده'}
        </ThemedText>
        <ThemedText color={BRAND.muted} className="mt-2 text-center text-sm">
          رأيك بيساعدنا نحسّن الخدمة ونحافظ على أفضل الكباتن.
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={goHome}
          className="mt-8 h-[50px] w-full items-center justify-center rounded-xl active:opacity-80"
          style={{ backgroundColor: BRAND.primary }}>
          <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
            رجوع للرئيسية
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  // ----- Rating form -----
  const chooseStars = (n: number) => {
    // Good and bad ratings offer different tags, so clear the old ones when the side changes.
    if (n >= 4 !== stars >= 4) setTags([]);
    if (n < 4) setTip(null);
    setStars(n);
  };
  const toggleTag = (t: string) =>
    setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const send = () =>
    submit.mutate({
      stars,
      tags,
      comment: comment.trim() || undefined,
      tipPiastres: tip ?? undefined,
    });

  const noun = serviceCopy[c.serviceType].noun;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      style={{ backgroundColor: BRAND.background }}>
      {screen}

      <View
        className="flex-row-reverse items-center justify-between px-5 pb-2"
        style={{ paddingTop: insets.top + 8 }}>
        <ThemedText className="text-lg font-bold">قيّم {noun}</ThemedText>
        <Pressable accessibilityRole="button" onPress={goHome} hitSlop={10}>
          <ThemedText color={BRAND.muted} className="text-[15px] font-bold">
            تخطي
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        {/* Captain */}
        <View className="items-center pt-4">
          <View
            className="h-[76px] w-[76px] items-center justify-center rounded-full"
            style={{ backgroundColor: BRAND.primarySoft }}>
            <ThemedText color={BRAND.primary} className="text-3xl font-bold">
              {c.captain.name.charAt(0)}
            </ThemedText>
          </View>
          <ThemedText className="mt-3 text-xl font-bold">{c.captain.name}</ThemedText>
          <ThemedText color={BRAND.muted} className="mt-[2px] text-[13px]">
            {c.captain.vehicle}، {serviceCopy[c.serviceType].feeShort}
            {money(c.amount)}
          </ThemedText>
        </View>

        <View className="mt-6">
          <ThemedText className="mb-4 text-center text-lg font-bold">
            إزاي كان {noun} مع {c.captain.name.split(' ')[0]}؟
          </ThemedText>
          <StarRow value={stars} onChange={chooseStars} />
        </View>

        {stars > 0 ? (
          <>
            <Section title={tagPrompt(stars)}>
              <ChipGroup
                items={tagsFor(c.serviceType, stars).map((t) => ({ id: t, label: t }))}
                selected={tags}
                onToggle={toggleTag}
              />
            </Section>

            <Section title="تعليق">
              <CommentBox value={comment} onChange={setComment} />
            </Section>
          </>
        ) : null}
      </ScrollView>

      <View
        className="px-5 pt-3"
        style={{
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: insets.bottom + 12,
        }}>
        {submit.isError ? (
          <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
            تعذر إرسال التقييم. حاول مرة أخرى.
          </ThemedText>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: stars === 0 || submit.isPending }}
          disabled={stars === 0 || submit.isPending}
          onPress={send}
          className="h-[52px] items-center justify-center rounded-xl active:opacity-80"
          style={{ backgroundColor: stars === 0 ? BRAND.line : BRAND.primary }}>
          <ThemedText
            color={stars === 0 ? BRAND.muted : BRAND.onPrimary}
            className="text-base font-bold">
            {submit.isPending ? 'جاري الإرسال...' : 'إرسال التقييم'}
          </ThemedText>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
