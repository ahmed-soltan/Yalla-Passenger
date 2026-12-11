import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  HomeHeader,
  RestaurantList,
  SectionHeader,
  ServiceChips,
  ServicePanel,
  StoreRow,
} from '@/features/home/ui/home-components';
import { services } from '@/features/home/constants/home-data';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import { useCurrentUser } from '@/shared/services/use-current-user';
import { useStores } from '@/features/stores/services/use-stores';
import type { StoreQuery } from '@/features/stores/services/use-stores';

const route = (path: string) => path as never;

export function HomePage() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const location = useGetUserLocation();
  const query: Omit<StoreQuery, 'type'> = {
    coords: {
      lat: location.data?.latitude ?? 30.556,
      lng: location.data?.longitude ?? 31.012,
    },
    sort: 'distance',
    openNow: false,
    freeDelivery: false,
    q: '',
  };

  const restaurantsResult = useStores(
    {
      type: 'restaurants',
      ...query,
    },
    true,
    6
  );
  const restaurants = useMemo(
    () => restaurantsResult.data?.pages.flatMap((page) => page.items) ?? [],
    [restaurantsResult.data]
  );

  const supermarketsResult = useStores({
    type: 'supermarkets',
    ...query,
  });
  const supermarkets = useMemo(
    () => supermarketsResult.data?.pages.flatMap((page) => page.items) ?? [],
    [supermarketsResult.data]
  );
  const pharmaciesResult = useStores({
    type: 'pharmacies',
    ...query,
    openNow: true,
  });
  const pharmacies = useMemo(
    () => pharmaciesResult.data?.pages.flatMap((page) => page.items) ?? [],
    [pharmaciesResult.data]
  );
  const name = user?.fullName?.trim() || 'مستخدم يلا';

  const open = (path: string) => () => router.push(route(path));
  const openStores = (type: string) => router.push(route(`/(app)/stores?type=${type}`));
  const openStore = (id: string, type: string) =>
    router.push(route(`/(app)/stores/${id}?type=${type}`));
  const openService = (id: string) => {
    if (id === 'parcels') {
      open('/(app)/parcel')();
      return;
    }

    if (id === 'scheduled') {
      open('/(app)/ride')();
      return;
    }

    openStores(id);
  };
  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 80 }}>
      <HomeHeader
        name={name}
        address={location?.data?.address || 'العنوان غير متاح'}
        onNotificationsPress={open('/(app)/notifications')}
        onSearchPress={open('/(app)/search')}
        onFilterPress={open('/(app)/(tabs)/services')}
      />

      <ServicePanel
        onRidePress={open('/(app)/ride')}
        onDeliveryPress={open('/(app)/(tabs)/services')}
      />
      <ServiceChips items={services} onPress={openService} />

      <SectionHeader title="مطاعم قريبة منك" onActionPress={() => openStores('restaurants')} />
      <View className="w-full items-start justify-start">
        <RestaurantList items={restaurants ?? []} onPress={(id) => openStore(id, 'restaurants')} />
      </View>

      <SectionHeader title="سوبر ماركت وبقالة" onActionPress={() => openStores('supermarkets')} />
      {supermarkets?.map((s) => (
        <StoreRow key={s.id} item={s} onPress={(id) => openStore(id, s.category)} />
      ))}

      <SectionHeader title="صيدليات مفتوحة دلوقتي" onActionPress={() => openStores('pharmacies')} />
      {pharmacies?.map((p) => (
        <StoreRow key={p.id} item={p} onPress={(id) => openStore(id, p.category)} />
      ))}
    </ScrollView>
  );
}
