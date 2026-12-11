// features/tracking/ui/tracking-page.tsx
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';

import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import {
  OutlineButton,
  PrimaryButton,
  Summary,
  formatMoney,
} from '@/features/finding-captain/ui/finding-captain-components';

import {
  CaptainRow,
  EtaHeader,
  Steps,
  TrackingMap,
  CodeCard,
} from '@/features/tracking/ui/tracking-components';
import { useTracking } from '../services/use-tracking';
import { useCancelOrder } from '@/features/finding-captain/services/use-cancel-order';
import { useOrderSignalR } from '@/features/orders/services/order-signalr';
import { useTrackingSignalR } from '@/features/tracking/services/tracking-signalr';
import { BRAND } from '@/shared/config/theme';
import { serviceCopy } from '@/entities/tracking/model/service-config';
import type {
  TrackingRealtimeUpdate,
  TrackingSnapshot,
} from '@/entities/tracking/model/tracking-types';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;
const STALE_AFTER_MS = 30_000;

export function TrackingPage({ orderId }: { orderId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { data, isPending, isError, refetch } = useTracking(orderId);
  const cancel = useCancelOrder(orderId, data?.serviceType);
  const { show } = useAppAlert();
  const [details, setDetails] = useState(false);
  const trackingEnabled = !!data && !['COMPLETED', 'CANCELLED'].includes(data.status);
  useOrderSignalR(orderId, trackingEnabled, {
    onAccepted: () => void refetch(),
    onCancelled: () => void refetch(),
    onExpired: () => void refetch(),
    onCounterOffer: () => void refetch(),
  });
  useTrackingSignalR(orderId, trackingEnabled, {
    onLocationUpdated: (update: TrackingRealtimeUpdate) => {
      if (update.orderId !== orderId) return;
      queryClient.setQueryData<TrackingSnapshot>(['tracking', orderId], (current) => {
        if (!current) return current;

        return {
          ...current,
          status: update.status ?? current.status,
          etaSeconds: update.etaSeconds !== undefined ? update.etaSeconds : current.etaSeconds,
          canCancel: update.canCancel ?? current.canCancel,
          captainLocation: update.captainLocation,
          routeToPickup: update.routeToPickup ?? current.routeToPickup,
          routeToDestination: update.routeToDestination ?? current.routeToDestination,
        };
      });
    },
  });

  const goHome = useMemo(() => () => router.replace(route('/(app)/(tabs)')), [router]);
  const goOrders = () => router.replace(route('/(app)/(tabs)/orders'));

  // This screen ends a flow, so "back" goes to the orders tab, not back through the old screens.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goOrders();
      return true;
    });
    return () => sub.remove();
  });

  useEffect(() => {
    if (data?.status === 'CANCELLED') goHome();
  }, [data?.status, goHome]);

  const screen = <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />;

  if (isPending) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: BRAND.background }}>
        {screen}
        <ActivityIndicator color={BRAND.primary} />
      </View>
    );
  }
  if (isError || !data) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
        {screen}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل التتبع"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  const done = data.status === 'COMPLETED';
  const now = new Date();
  const stale =
    !done &&
    (!data.captainLocation ||
      now.getTime() - new Date(data.captainLocation.updatedAt).getTime() > STALE_AFTER_MS);
  const copy = serviceCopy[data.serviceType];
  const amountLabel = copy.amountLabel;

  const confirmCancel = () =>
    show('إلغاء الطلب؟', copy.cancelMessage, [
      { text: 'رجوع', style: 'cancel' },
      { text: 'إلغاء الطلب', style: 'destructive', onPress: () => cancel.mutate() },
    ]);

  const openChat = () => router.push(route(`/(app)/orders/chat?orderId=${orderId}`));
  const openRating = () => router.push(route(`/(app)/orders/rating?orderId=${orderId}`));

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      {screen}

      <View className="flex-1">
        <TrackingMap data={data} bottomPadding={done ? 280 : details ? 560 : 400} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع للطلبات"
          onPress={goOrders}
          className="absolute right-4 h-11 w-11 items-center justify-center rounded-full"
          style={{
            top: insets.top + 8,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: BRAND.line,
          }}>
          <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
        </Pressable>
      </View>

      {/* Bottom sheet */}
      <View
        className="absolute bottom-0 left-0 right-0 rounded-t-[20px] px-5 pt-5"
        style={{
          backgroundColor: BRAND.background,
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: insets.bottom + 16,
        }}>
        {done ? (
          <>
            <View className="items-center pb-2">
              <View
                className="h-16 w-16 items-center justify-center rounded-full"
                style={{ backgroundColor: BRAND.successBg }}>
                <Ionicons name="checkmark" size={34} color={BRAND.success} />
              </View>
              <ThemedText className="mt-3 text-center text-2xl font-bold">
                {copy.completedTitle}
              </ThemedText>
              <ThemedText color={BRAND.muted} className="mt-1 text-center text-sm">
                {amountLabel} {formatMoney(data.amountPiastres)}
              </ThemedText>
            </View>
            <View className="mt-3 gap-2">
              <PrimaryButton label="قيّم الكابتن" onPress={openRating} />
              <OutlineButton label="رجوع للرئيسية" onPress={goHome} />
            </View>
          </>
        ) : (
          <>
            <EtaHeader
              statusText={copy.statusText[data.status]}
              etaSeconds={data.etaSeconds}
              stale={stale}
            />
            <Steps serviceType={data.serviceType} status={data.status} />
            {copy.code && data.code ? (
              <CodeCard
                label={copy.code.label}
                hint={copy.code.hint}
                code={data.code}
                shareText={copy.code.shareMessage}
              />
            ) : null}
            <CaptainRow captain={data.captain} onChat={openChat} />

            <Pressable
              accessibilityRole="button"
              onPress={() => setDetails((v) => !v)}
              className="flex-row-reverse items-center justify-between py-2">
              <ThemedText className="flex-1 text-right text-[15px] font-bold">
                تفاصيل الطلب
              </ThemedText>
              <Ionicons
                name={details ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={BRAND.muted}
              />
            </Pressable>
            {details ? (
              <Summary
                pickup={data.pickup.label}
                destination={data.destination.label}
                amount={data.amountPiastres}
                amountLabel={amountLabel}
              />
            ) : null}

            {data.canCancel ? (
              <View className="mt-2">
                {cancel.isError ? (
                  <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
                    تعذر إلغاء الطلب. حاول مرة أخرى.
                  </ThemedText>
                ) : null}
                <OutlineButton
                  label={cancel.isPending ? 'جاري الإلغاء...' : 'إلغاء الطلب'}
                  onPress={confirmCancel}
                  disabled={cancel.isPending}
                />
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
