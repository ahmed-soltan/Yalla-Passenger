// features/finding-captain/ui/finding-captain-page.tsx
import { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { serviceCopy } from '@/entities/tracking/model/service-config';
import { BRAND_MAP_STYLE } from '@/shared/config/map-style';
import { useOrderSnapshot } from '@/features/finding-captain/services/use-order-snapshot';
import { useCancelOrder } from '@/features/finding-captain/services/use-cancel-order';
import { useRetrySearch } from '@/features/finding-captain/services/use-retry-search';
import { useOrderSignalR } from '@/features/orders/services/order-signalr';
import { useAppAlert } from '@/shared/ui/alert';
import {
  Notice,
  OutlineButton,
  PrimaryButton,
  PulseRings,
  SearchBar,
  Summary,
  useElapsed,
} from '@/features/finding-captain/ui/finding-captain-components';

const route = (path: string) => path as never;

export function FindingCaptainPage({ orderId }: { orderId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const order = useOrderSnapshot(orderId);
  const retry = useRetrySearch(orderId);
  const { show } = useAppAlert();
  const data = order.data;
  const cancel = useCancelOrder(orderId, data?.serviceType);
  const elapsed = useElapsed(data?.status === 'SEARCHING' ? data.createdAt : undefined);

  const goHome = useCallback(() => router.replace('/'), [router]);
  useOrderSignalR(orderId, !!data, {
    onAccepted: () =>
      router.push(route(`/(app)/orders/tracking?orderId=${encodeURIComponent(orderId)}`)),
    onCancelled: goHome,
    onExpired: goHome,
    onCounterOffer: () => void order.refetch(),
  });

  const confirmCancel = () =>
    show('إلغاء الطلب؟', 'هنوقف البحث عن كابتن.', [
      { text: 'كمّل البحث', style: 'cancel' },
      { text: 'إلغاء الطلب', style: 'destructive', onPress: () => cancel.mutate() },
    ]);

  // Don't let a back swipe or the Android back button silently abandon the search.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (data?.status === 'SEARCHING') {
        confirmCancel();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  });

  // Captain found: show it for a moment, then go to tracking. Cancelled: back to home.
  useEffect(() => {
    if (data?.status === 'ACCEPTED') {
      const t = setTimeout(
        () => router.push(route(`/(app)/orders/tracking?orderId=${orderId}`)),
        1400
      );
      return () => clearTimeout(t);
    }
    if (data?.status === 'CANCELLED') goHome();
  }, [data?.status, goHome, orderId, router]);

  // Keep the pickup visible above the sheet by moving the map center slightly south.
  const region = useMemo(() => {
    if (!data) return undefined;
    const delta = 0.016;
    return {
      latitude: data.pickup.location.lat - delta * 0.22,
      longitude: data.pickup.location.lng,
      latitudeDelta: delta,
      longitudeDelta: delta,
    };
  }, [data]);

  const screen = <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />;

  if (order.isPending) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: BRAND.background }}>
        {screen}
        <ActivityIndicator color={BRAND.primary} />
      </View>
    );
  }
  if (order.isError || !data || !region) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
        {screen}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل الطلب"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => order.refetch()}
        />
      </View>
    );
  }

  const searching = data.status === 'SEARCHING';
  const found = data.status === 'ACCEPTED';
  const none = data.status === 'EXPIRED';

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      {screen}

      <MapView
        provider={PROVIDER_GOOGLE}
        customMapStyle={BRAND_MAP_STYLE}
        style={{ flex: 1 }}
        region={region}
        pointerEvents="none"
        scrollEnabled={true}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}>
        <Marker
          coordinate={{ latitude: data.pickup.location.lat, longitude: data.pickup.location.lng }}
          pinColor={BRAND.primary}
        />
      </MapView>
      {searching ? <PulseRings topPercent={28} /> : null}

      <View
        className="absolute bottom-0 left-0 right-0 rounded-t-[20px] px-5 pt-5"
        style={{
          backgroundColor: BRAND.background,
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: insets.bottom + 12,
        }}>
        {searching ? (
          <>
            <ThemedText className="text-right text-2xl font-bold">
              بندوّر على كابتن قريب منك
            </ThemedText>
            <ThemedText color={BRAND.muted} className="mb-4 mt-1 text-right text-sm">
              ثواني وهنوصلك بأقرب كابتن. مدة البحث {elapsed}
            </ThemedText>
            <SearchBar />
          </>
        ) : null}

        {found ? (
          <Notice
            icon="checkmark-circle"
            color={BRAND.success}
            title="لقينا كابتن!"
            message="هنوديك لصفحة التتبع..."
          />
        ) : null}

        {none ? (
          <Notice
            icon="people-outline"
            color={BRAND.primary}
            title="مفيش كباتن متاحين دلوقتي"
            message="الكباتن القريبين مشغولين. جرّب تاني بعد شوية."
          />
        ) : null}

        {!found ? (
          <>
            <Summary
              pickup={data.pickup.label}
              destination={data.destination.label}
              amount={data.amountPiastres}
              amountLabel={serviceCopy[data.serviceType].estimateLabel}
            />
            {cancel.isError || retry.isError ? (
              <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
                حصلت مشكلة. حاول مرة أخرى.
              </ThemedText>
            ) : null}
            <View className="gap-2">
              {none ? (
                <PrimaryButton
                  label={retry.isPending ? 'جاري البحث...' : 'ابحث تاني'}
                  onPress={() => retry.mutate()}
                  disabled={retry.isPending}
                />
              ) : null}
              <OutlineButton
                label={cancel.isPending ? 'جاري الإلغاء...' : 'إلغاء الطلب'}
                onPress={searching ? confirmCancel : () => cancel.mutate()}
                disabled={cancel.isPending}
              />
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}
