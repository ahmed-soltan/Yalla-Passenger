// features/stores/ui/stores-page.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { type ApiStore, parseStoreType, storeTypes } from '@/entities/stores/model/store-types';
import { useStores, type StoreSort } from '@/features/stores/services/use-stores';
import {
  FilterBar,
  StatePanel,
  StoreCard,
  StoreSkeleton,
} from '@/features/stores/ui/stores-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';

const route = (path: string) => path as never;
const num = new Intl.NumberFormat('ar-EG');

function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// One screen for every kind of place. The `type` URL param decides what the backend returns.
export function StoresPage({ type: rawType }: { type?: string | string[] }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const type = parseStoreType(rawType);

  const { data } = useGetUserLocation();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const [sort, setSort] = useState<StoreSort>('distance');
  const [openNow, setOpenNow] = useState(false);
  const [freeDelivery, setFreeDelivery] = useState(false);

  const coords = useMemo(() => {
    if (data) {
      return { lat: data.latitude, lng: data.longitude };
    }
    return { lat: 30.556, lng: 31.012 }; // default to Shibin El Kom
  }, [data]);

  // Hooks must run before any early return, so give them a safe default type.
  const result = useStores({ type: type ?? 'restaurants', coords, sort, openNow, freeDelivery, q });
  const stores = useMemo(() => result.data?.pages.flatMap((p) => p.items) ?? [], [result.data]);

  const goBack = () => router.back();

  if (!type) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.surface, paddingTop: insets.top + 16 }}>
        <StatePanel
          icon="alert-circle-outline"
          title="القسم ده مش متاح"
          message="رجّع تاني واختار من الخدمات."
          actionLabel="الخدمات"
          onAction={goBack}
        />
      </View>
    );
  }

  const config = storeTypes[type];
  const openStore = (s: ApiStore) => router.push(route(`/(app)/stores/${s.id}?type=${type}`));
  const filtered = !!q || openNow || freeDelivery;
  const loaded = !result.isPending && !result.isError;

  const header = (
    <View>
      {/* Orange header with search, same language as the home screen */}
      <LinearGradient
        colors={[BRAND.primaryLight, BRAND.primary, BRAND.peach]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: 22,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
        }}>
        <View className="flex-row-reverse items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            onPress={goBack}
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: BRAND.onPrimaryGlass }}>
            <Ionicons name="chevron-forward" size={22} color={BRAND.onPrimary} />
          </Pressable>
          <View className="flex-1">
            <ThemedText color={BRAND.onPrimary} className="text-right text-[26px] font-bold">
              {config.title}
            </ThemedText>
            <ThemedText
              color={BRAND.onPrimary}
              className="text-right text-xs"
              style={{ opacity: 0.85 }}>
              القريبة من موقعك
            </ThemedText>
          </View>
        </View>

        <View
          className="mt-4 h-[52px] flex-row-reverse items-center gap-3 rounded-full px-4"
          style={{
            backgroundColor: '#FFFFFF',
            shadowColor: '#963C14',
            shadowOpacity: 0.18,
            shadowRadius: 14,
            shadowOffset: { width: 0, height: 6 },
            elevation: 5,
          }}>
          <Ionicons name="search-outline" size={20} color={BRAND.muted} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={config.searchPlaceholder}
            placeholderTextColor={BRAND.muted}
            textAlign="right"
            returnKeyType="search"
            accessibilityLabel="بحث"
            style={{ flex: 1, color: BRAND.text, fontSize: 12, fontFamily: 'Cairo' }}
          />
          {text ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="مسح البحث"
              onPress={() => setText('')}>
              <Ionicons name="close-circle" size={18} color={BRAND.muted} />
            </Pressable>
          ) : null}
        </View>
      </LinearGradient>

      <FilterBar
        sort={sort}
        onSort={setSort}
        openNow={openNow}
        onOpenNow={() => setOpenNow((v) => !v)}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(route(`/(app)/stores/custom?type=${type}`))}
        className="mx-5 mb-4 flex-row-reverse items-center justify-center gap-2 rounded-xl px-4 py-3 active:opacity-70"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <Ionicons name="map-outline" size={19} color={BRAND.primary} />
        <ThemedText color={BRAND.primary} className="text-[14px] font-bold">
          مش لاقي المكان؟ حدده على الخريطة
        </ThemedText>
      </Pressable>

      {loaded && stores.length > 0 ? (
        <ThemedText color={BRAND.muted} className="mx-5 mb-3 text-right text-[13px] font-bold">
          {num.format(stores.length)} {config.title} قريبة منك
        </ThemedText>
      ) : null}
    </View>
  );

  return (
    <FlatList
      data={result.isPending ? [] : stores}
      keyExtractor={(s) => s.id}
      renderItem={({ item }) => <StoreCard store={item} config={config} onPress={openStore} />}
      ListHeaderComponent={header}
      style={{ backgroundColor: BRAND.background }}
      contentContainerStyle={{ paddingBottom: 12 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      onEndReachedThreshold={0.4}
      onEndReached={() =>
        result.hasNextPage && !result.isFetchingNextPage && result.fetchNextPage()
      }
      refreshControl={
        <RefreshControl
          refreshing={result.isRefetching && !result.isFetchingNextPage}
          onRefresh={() => result.refetch()}
          tintColor={BRAND.primary}
        />
      }
      ListFooterComponent={
        result.isFetchingNextPage ? (
          <ActivityIndicator color={BRAND.primary} style={{ marginVertical: 16 }} />
        ) : null
      }
      ListEmptyComponent={
        result.isPending ? (
          <StoreSkeleton />
        ) : result.isError ? (
          <StatePanel
            icon="cloud-offline-outline"
            title="تعذر تحميل القائمة"
            message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
            actionLabel="إعادة المحاولة"
            onAction={() => result.refetch()}
          />
        ) : filtered ? (
          <StatePanel
            icon="search-outline"
            title="مفيش نتايج"
            message="جرّب تغيّر البحث أو تشيل الفلاتر."
            actionLabel="مسح الفلاتر"
            onAction={() => {
              setText('');
              setOpenNow(false);
              setFreeDelivery(false);
            }}
          />
        ) : (
          <StatePanel
            icon={config.icon}
            title={`${config.emptyTitle} قريبة منك`}
            message="لسه مفيش شركاء في منطقتك. هنضيف قريب."
          />
        )
      }
    />
  );
}
