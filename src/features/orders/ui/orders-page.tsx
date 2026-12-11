// features/orders/ui/orders-page.tsx
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { fetchOrderDetails } from '@/entities/order-details/api/order-details-api';
import { ThemedText } from '@/features/account/ui/account-components';
import type { ActivityItem } from '@/entities/orders/model/orders-data';
import {
  ActiveCard,
  EmptyState,
  FilterChips,
  PastRow,
  ScopeTabs,
  SkeletonRows,
  type TypeFilter,
} from '@/features/orders/ui/orders-components';
import { ActivityScope, useActivity } from '../services/use-activity';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;

export function OrdersPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { show } = useAppAlert();
  const [scope, setScope] = useState<ActivityScope>('active');
  const [filter, setFilter] = useState<TypeFilter>('all');

  const current = useActivity('active');
  // Call both hooks every render, then pick one (rules of hooks).
  const past = useActivity('past');
  const result = scope === 'active' ? current : past;

  const items = useMemo(() => {
    const all = result.data ?? [];
    if (filter === 'all') return all;
    return all.filter((i) => i.serviceType === filter);
  }, [result.data, filter]);

  const openOrder = (id: string) => router.push(route(`/(app)/orders/${id}`));
  const repeat = async (id: string) => {
    try {
      const order = await fetchOrderDetails(id);
      if (order.serviceType === 'STORE_DELIVERY' && order.store) {
        const params = new URLSearchParams({
          type: order.store.category,
          ...(order.items.length
            ? { initialItems: order.items.map((item) => item.name).join('\n') }
            : {}),
        });
        router.push(route(`/(app)/stores/${order.store.id}?${params.toString()}`));
        return;
      }
      if (order.serviceType === 'RIDE') {
        router.push(route('/(app)/ride'));
        return;
      }
      show('لا يمكن إعادة الطلب', 'هذا النوع من الطلبات لا يدعم الإعادة الآن.');
    } catch {
      show('تعذر فتح الطلب', 'تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
    }
  };

  const header = (
    <View style={{ paddingTop: insets.top + 16, paddingBottom: 8, backgroundColor: BRAND.background }}>
      <View className="mx-5">
        <ThemedText className="text-right text-3xl font-bold">طلباتي</ThemedText>
      </View>
      <ScopeTabs value={scope} onChange={setScope} activeCount={current.data?.length ?? 0} />
      <FilterChips value={filter} onChange={setFilter} />
    </View>
  );

  const renderItem = ({ item }: { item: ActivityItem }) =>
    scope === 'active' ? (
      <ActiveCard item={item} onTrack={openOrder} />
    ) : (
      <PastRow item={item} onPress={openOrder} onRepeat={repeat} />
    );

  return (
    <FlatList
      data={result.isPending ? [] : items}
      keyExtractor={(i) => i.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
      style={{ backgroundColor: BRAND.background }}
      contentContainerStyle={{ paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={result.isRefetching && !result.isPending}
          onRefresh={() => result.refetch()}
          tintColor={BRAND.primary}
        />
      }
      ListEmptyComponent={
        result.isPending ? (
          <SkeletonRows />
        ) : result.isError ? (
          <View
            className="mx-5 mt-6 flex-row-reverse items-center justify-between rounded-2xl px-4 py-3"
            style={{ backgroundColor: 'rgba(184,67,42,0.08)' }}>
            <ThemedText color="#B8432A" className="flex-1 text-right text-sm">
              تعذر تحميل طلباتك.
            </ThemedText>
            <Pressable accessibilityRole="button" onPress={() => result.refetch()}>
              <ThemedText color={BRAND.primary} className="text-sm font-bold">
                إعادة المحاولة
              </ThemedText>
            </Pressable>
          </View>
        ) : scope === 'active' ? (
          <EmptyState
            title="مفيش طلبات شغالة"
            message="أي مشوار أو طلب جديد هيظهر هنا وإنت بتتابعه."
            actionLabel="تصفح الخدمات"
            onAction={() => router.push(route('/(app)/(tabs)/services'))}
          />
        ) : (
          <EmptyState
            title="لسه مفيش طلبات"
            message="أول طلب هيظهر هنا بعد ما يخلص."
            actionLabel="تصفح الخدمات"
            onAction={() => router.push(route('/(app)/(tabs)/services'))}
          />
        )
      }
    />
  );
}
