// features/stores/ui/search-page.tsx
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import { useStores } from '@/features/stores/services/use-stores';
import { StatePanel, StoreCard, StoreSkeleton } from '@/features/stores/ui/stores-components';
import { ApiStore, StoreTypeId, storeTypes } from '@/entities/stores/model/store-types';
import { BRAND } from '@/shared/config/theme';

const route = (path: string) => path as never;

function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// Search across restaurants, supermarkets, pharmacies and the rest. Opened from the Home search bar.
export function SearchPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const searching = q.length >= 2;

  const { data: loc } = useGetUserLocation();
  const coords = useMemo(
    () => (loc ? { lat: loc.latitude, lng: loc.longitude } : { lat: 30.556, lng: 31.012 }),
    [loc]
  );
  const result = useStores(
    { type: null, coords, sort: 'distance', openNow: false, freeDelivery: false, q },
    searching
  );
  const stores = useMemo(() => result.data?.pages.flatMap((p) => p.items) ?? [], [result.data]);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));
  const openStore = (s: ApiStore) => router.push(route(`/(app)/stores/${s.id}?type=${s.category}`));
  const configFor = (s: ApiStore) =>
    storeTypes[s.category as StoreTypeId] ?? storeTypes.restaurants;

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        className="flex-row-reverse items-center gap-3 px-5 pb-3"
        style={{ paddingTop: insets.top + 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={goBack}
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
        </Pressable>
        <View
          className="h-[46px] flex-1 flex-row-reverse items-center gap-2 rounded-full px-4"
          style={{ backgroundColor: BRAND.surface, borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="search-outline" size={18} color={BRAND.muted} />
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            placeholder="دوّر على محل أو أكلة"
            placeholderTextColor={BRAND.muted}
            textAlign="right"
            returnKeyType="search"
            accessibilityLabel="بحث"
            style={{ flex: 1, color: BRAND.text, fontSize: 12, fontFamily: 'Cairo' }}
          />
          {text ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="مسح"
              onPress={() => setText('')}>
              <Ionicons name="close-circle" size={18} color={BRAND.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {!searching ? (
        <View className="mx-5 mt-2">
          <ThemedText color={BRAND.muted} className="mb-3 text-right text-[13px] font-bold">
            أو اختار قسم
          </ThemedText>
          <View className="flex-row-reverse flex-wrap gap-2">
            {(Object.entries(storeTypes) as [StoreTypeId, (typeof storeTypes)[StoreTypeId]][]).map(
              ([id, c]) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  onPress={() => router.push(route(`/(app)/stores?type=${id}`))}
                  className="flex-row-reverse items-center gap-2 rounded-full px-4 py-[10px] active:opacity-70"
                  style={{ borderWidth: 1, borderColor: BRAND.line, backgroundColor: '#FFFFFF' }}>
                  <Ionicons name={c.icon} size={16} color={BRAND.primary} />
                  <ThemedText className="text-[13px] font-bold">{c.title}</ThemedText>
                </Pressable>
              )
            )}
          </View>
        </View>
      ) : (
        <FlatList
          data={result.isPending ? [] : stores}
          keyExtractor={(s) => s.id}
          renderItem={({ item }) => (
            <StoreCard store={item} config={configFor(item)} onPress={openStore} />
          )}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          onEndReachedThreshold={0.4}
          onEndReached={() =>
            result.hasNextPage && !result.isFetchingNextPage && result.fetchNextPage()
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
                title="تعذر البحث"
                message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
                actionLabel="إعادة المحاولة"
                onAction={() => result.refetch()}
              />
            ) : (
              <StatePanel
                icon="search-outline"
                title="مفيش نتايج"
                message={`مالقيناش حاجة اسمها «${q}» قريبة منك.`}
              />
            )
          }
        />
      )}
    </View>
  );
}
