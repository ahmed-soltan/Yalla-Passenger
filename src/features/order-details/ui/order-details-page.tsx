// features/order-details/ui/order-details-page.tsx
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { isActive } from '@/entities/order-details/model/order-details-types';
import { useOrderDetails } from '@/features/order-details/services/use-order-details';
import {
  ActionButton,
  Block,
  CaptainBlock,
  FareBlock,
  ItemsBox,
  RouteBlock,
  Summary,
} from '@/features/order-details/ui/order-details-components';

const route = (path: string) => path as never;

export function OrderDetailsPage({ id }: { id: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const q = useOrderDetails(id);

  const goBack = () => router.back();
  const screen = <Stack.Screen options={{ headerShown: false }} />;

  const header = (
    <View className="flex-row-reverse items-center gap-3 px-5 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        onPress={goBack}
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ borderWidth: 1, borderColor: BRAND.line }}>
        <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
      </Pressable>
      <ThemedText className="flex-1 text-left text-lg font-bold">تفاصيل الطلب</ThemedText>
    </View>
  );

  if (q.isPending) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {screen}
        {header}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={BRAND.primary} />
        </View>
      </View>
    );
  }
  if (q.isError || !q.data) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {screen}
        {header}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل الطلب"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => q.refetch()}
        />
      </View>
    );
  }

  const o = q.data;
  const active = isActive(o.status);

  const track = () =>
    router.push(
      route(
        o.status === 'SEARCHING'
          ? `/(app)/orders/finding-captain?orderId=${o.id}`
          : `/(app)/orders/tracking?orderId=${o.id}`
      )
    );
  const rate = () => router.push(route(`/(app)/orders/rating?orderId=${o.id}`));
  const reorder = () =>
    router.push(
      route(
        o.store
          ? `/(app)/stores/${o.store.id}?type=${encodeURIComponent(o.store.category)}${
              o.items.length ? `&initialItems=${encodeURIComponent(o.items.map((item) => item.name).join('\n'))}` : ''
            }`
          : '/(app)/ride'
      )
    );
  const help = () => router.push(route(`/(app)/help?orderId=${o.id}`));

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      {screen}
      {header}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 12 }}
        refreshControl={
          <RefreshControl
            refreshing={q.isRefetching}
            onRefresh={() => q.refetch()}
            tintColor={BRAND.primary}
          />
        }>
        <Summary order={o} />

        {active ? (
          <View className="mx-5 mt-4">
            <ActionButton primary icon="navigate" label="تتبع الطلب" onPress={track} />
          </View>
        ) : null}

        {o.status === 'CANCELLED' && o.cancelReason ? (
          <View
            className="mx-5 mt-4 rounded-xl px-4 py-3"
            style={{ backgroundColor: BRAND.surface }}>
            <ThemedText color={BRAND.muted} className="text-right text-sm">
              {o.cancelReason}
            </ThemedText>
          </View>
        ) : null}

        <Block title="المسار">
          <RouteBlock pickup={o.pickup.label} destination={o.destination.label} />
        </Block>

        {o.items.length ? (
          <Block title="طلبك">
            <ItemsBox text={o.items.map((item) => item.name).join('\n')} />
          </Block>
        ) : null}

        {o.captain ? (
          <Block title="الكابتن">
            <CaptainBlock captain={o.captain} myRating={o.myRating} />
          </Block>
        ) : null}

        {o.status !== 'CANCELLED' && o.fare.lines.length > 0 ? (
          <Block
            title={
              o.serviceType === 'RIDE'
                ? 'الحساب'
                : o.serviceType === 'PARCEL'
                  ? 'الشحن والدفع'
                  : 'التوصيل والدفع'
            }>
            <FareBlock order={o} />
          </Block>
        ) : null}

        <View className="mx-5 mt-5 gap-2">
          {o.canRate && o.myRating == null ? (
            <ActionButton primary icon="star" label="قيّم الكابتن" onPress={rate} />
          ) : null}
          {o.canReorder ? (
            <ActionButton
              primary={!o.canRate || o.myRating != null}
              icon="refresh"
              label={o.serviceType === 'RIDE' ? 'احجز تاني' : 'اطلب تاني'}
              onPress={reorder}
            />
          ) : null}
          <ActionButton icon="help-buoy" label="محتاج مساعدة في الطلب ده؟" onPress={help} />
        </View>
      </ScrollView>
    </View>
  );
}
