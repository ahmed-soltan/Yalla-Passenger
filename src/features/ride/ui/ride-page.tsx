// features/ride/ui/ride-page.tsx
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import type { Destination, LatLng } from '@/entities/store-order/model/store-order-types';
import { DestinationSheet } from '@/features/store-order/ui/store-order-components';
import type { VehicleType } from '@/entities/ride/model/ride-types';
import {
  LocationFields,
  PickOnMapOverlay,
  QuoteLoading,
  RideOptionRow,
  VehicleTabs,
  type VehicleSummary,
} from '@/features/ride/ui/ride-components';
import { useReverseGeocode } from '@/features/store-order/services/use-reverse-geocode';
import { useRideQuote } from '../services/use-ride-quote';
import { useCreateRide } from '../services/use-create-ride';
import { BRAND } from '@/shared/config/theme';
import { BRAND_MAP_STYLE } from '@/shared/config/map-style';

const route = (path: string) => path as never;
const num = new Intl.NumberFormat('ar-EG');
const SHEBIN: LatLng = { lat: 30.556, lng: 31.012 }; // used until the phone's location arrives
const toMap = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });
const money = (piasters: number) => `${num.format(piasters / 100)} ج.م`;

export function RidePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data: loc } = useGetUserLocation();
  const userCoords = useMemo(() => (loc ? { lat: loc.latitude, lng: loc.longitude } : null), [loc]);
  const reverse = useReverseGeocode(userCoords);

  // Pickup: the customer's location by default, or an address they searched for, or a point on the map.
  const [chosenPickup, setChosenPickup] = useState<Destination | null>(null);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [sheet, setSheet] = useState<'pickup' | 'destination' | null>(null);
  const [pickMode, setPickMode] = useState(false);
  const [center, setCenter] = useState<LatLng | null>(null);
  const [vehicleType, setVehicleType] = useState<VehicleType>('CAR');
  const [optionId, setOptionId] = useState<string | null>(null);
  const [map, setMap] = useState<MapView | null>(null);

  const current: Destination | null = useMemo(
    () =>
      userCoords
        ? {
            label: reverse.data?.label ?? 'موقعك الحالي',
            subtitle: null,
            location: userCoords,
            source: 'current',
          }
        : null,
    [userCoords, reverse.data]
  );
  const pickup = chosenPickup ?? current;

  const quote = useRideQuote(pickup?.location ?? null, destination?.location ?? null, vehicleType);
  const createRide = useCreateRide();
  const centerAddress = useReverseGeocode(pickMode ? center : null);

  const options = useMemo(() => quote.data?.options ?? [], [quote.data]);

  // The cheapest fare per vehicle type, counting only options that have a captain nearby.
  const summary: VehicleSummary = useMemo(() => {
    const from = (t: VehicleType) => {
      const fares = options
        .filter((o) => o.vehicleType === t && o.etaSeconds != null)
        .map((o) => o.farePiastres);
      return fares.length ? Math.min(...fares) : null;
    };
    return {
      CAR: { from: from('CAR') },
      MOTORCYCLE: { from: from('MOTORCYCLE') },
      SCOOTER: { from: from('SCOOTER') },
    };
  }, [options]);

  // If the chosen vehicle type has no captain, switch to the other one when it does.
  useEffect(() => {
    if (!options.length || summary[vehicleType].from != null) return;
    const next = (['CAR', 'MOTORCYCLE', 'SCOOTER'] as VehicleType[]).find(
      (t) => summary[t].from != null
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (next) setVehicleType(next);
  }, [options.length, summary, vehicleType]);

  // Show only the options of the chosen type, and keep the selected one valid.
  const visible = options.filter((o) => o.vehicleType === vehicleType);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!visible.length) return setOptionId(null);
    if (!visible.some((o) => o.id === optionId && o.etaSeconds != null)) {
      setOptionId(visible.find((o) => o.etaSeconds != null)?.id ?? null);
    }
  }, [visible, optionId, vehicleType]);
  const selected = visible.find((o) => o.id === optionId) ?? null;

  // When a single passenger would pay less on a motorcycle, say so.
  const cheapestTwoWheeler = (['MOTORCYCLE', 'SCOOTER'] as VehicleType[])
    .filter((t) => summary[t].from != null)
    .sort((a, b) => (summary[a].from as number) - (summary[b].from as number))[0];
  const saving =
    vehicleType === 'CAR' && summary.CAR.from != null && cheapestTwoWheeler
      ? summary.CAR.from - (summary[cheapestTwoWheeler].from as number)
      : 0;

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));

  // Show both points above the sheet once there is a destination.
  useEffect(() => {
    if (!map || !pickup || !destination || pickMode) return;
    const t = setTimeout(
      () =>
        map.fitToCoordinates([toMap(pickup.location), toMap(destination.location)], {
          edgePadding: { top: 120, right: 60, bottom: 520, left: 60 },
          animated: true,
        }),
      300
    );
    return () => clearTimeout(t);
  }, [map, pickup, destination, pickMode]);

  const startPickOnMap = () => {
    const start = pickup?.location ?? SHEBIN;
    setCenter(start);
    setSheet(null);
    setPickMode(true);
    map?.animateToRegion({ ...toMap(start), latitudeDelta: 0.006, longitudeDelta: 0.006 }, 400);
  };

  const confirmMapPoint = () => {
    if (!center) return;
    setChosenPickup({
      label: centerAddress.data?.label ?? 'النقطة المحددة',
      subtitle: centerAddress.data?.formatted ?? null,
      location: center,
      source: 'map',
    });
    setPickMode(false);
  };

  const request = () => {
    if (!pickup || !destination || !selected || !quote.data) return;
    createRide.mutate(
      {
        quoteId: quote.data.quoteId,
        optionId: selected.id,
        vehicleType: selected.vehicleType,
        pickup: {
          latitude: pickup.location.lat,
          longitude: pickup.location.lng,
          address: pickup.label,
        },
        destination: {
          latitude: destination.location.lat,
          longitude: destination.location.lng,
          address: destination.label,
        },
        passengerOfferedFarePiastres: quote.data.pricing.recommendedFarePiastres,
      },
      {
        onSuccess: ({ id }) => router.replace(route(`/(app)/orders/finding-captain?orderId=${id}`)),
      }
    );
  };

  const canRequest =
    !!pickup && !!destination && !!selected && !!quote.data && !createRide.isPending;
  const noCaptains = options.length > 0 && options.every((o) => o.etaSeconds == null);

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <MapView
        ref={setMap}
        provider={PROVIDER_GOOGLE}
        customMapStyle={BRAND_MAP_STYLE}
        style={{ flex: 1 }}
        initialRegion={{
          ...toMap(userCoords ?? SHEBIN),
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        scrollEnabled={true}
        zoomEnabled={pickMode}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        showsUserLocation
        onRegionChangeComplete={(r) =>
          pickMode && setCenter({ lat: r.latitude, lng: r.longitude })
        }>
        {!pickMode && pickup ? (
          <Marker coordinate={toMap(pickup.location)} pinColor={BRAND.primary} title="الاستلام" />
        ) : null}
        {!pickMode && destination ? (
          <Marker coordinate={toMap(destination.location)} pinColor={BRAND.dark} title="الوجهة" />
        ) : null}
        {!pickMode && quote.data && destination ? (
          <Polyline
            coordinates={quote.data.route.map(toMap)}
            strokeColor={BRAND.primary}
            strokeWidth={5}
            lineCap="round"
          />
        ) : null}
      </MapView>

      {!pickMode ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={goBack}
          className="absolute right-4 h-11 w-11 items-center justify-center rounded-full"
          style={{
            top: insets.top + 8,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: BRAND.line,
          }}>
          <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
        </Pressable>
      ) : null}

      {pickMode ? (
        <PickOnMapOverlay
          address={centerAddress.data?.label ?? null}
          loading={centerAddress.isPending || centerAddress.isFetching}
          top={insets.top + 12}
          bottom={insets.bottom}
          onConfirm={confirmMapPoint}
          onCancel={() => setPickMode(false)}
        />
      ) : (
        <View
          className="absolute bottom-0 left-0 right-0 rounded-t-[20px] px-5 pt-5"
          style={{
            backgroundColor: BRAND.background,
            borderTopWidth: 1,
            borderTopColor: BRAND.line,
            paddingBottom: insets.bottom + 12,
          }}>
          <LocationFields
            pickup={pickup}
            destination={destination}
            pickupLoading={!chosenPickup && !!userCoords && reverse.isPending}
            onPickup={() => setSheet('pickup')}
            onDestination={() => setSheet('destination')}
          />

          {destination ? (
            <>
              {quote.data ? (
                <ThemedText color={BRAND.muted} className="mb-2 mt-4 text-right text-[13px]">
                  {num.format(Math.round(quote.data.estimatedDistanceMeters / 100) / 10)} كم، حوالي{' '}
                  {num.format(Math.ceil(quote.data.estimatedDurationSeconds / 60))} دقيقة
                </ThemedText>
              ) : null}

              {quote.data ? (
                <View className="mb-3">
                  <VehicleTabs value={vehicleType} onChange={setVehicleType} summary={summary} />
                  {saving > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => cheapestTwoWheeler && setVehicleType(cheapestTwoWheeler)}
                      className="mt-2 active:opacity-70">
                      <ThemedText
                        color={BRAND.success}
                        className="text-right text-[13px] font-bold">
                        وفّر {money(saving)} لو ركبت{' '}
                        {cheapestTwoWheeler === 'SCOOTER' ? 'سكوتر' : 'موتوسيكل'} (لراكب واحد)
                      </ThemedText>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              {quote.isPending ? (
                <QuoteLoading />
              ) : quote.isError ? (
                <View
                  className="mt-4 flex-row-reverse items-center justify-between rounded-xl px-4 py-3"
                  style={{ backgroundColor: 'rgba(184,67,42,0.08)' }}>
                  <ThemedText color="#B8432A" className="flex-1 text-right text-sm">
                    تعذر حساب الأجرة.
                  </ThemedText>
                  <Pressable accessibilityRole="button" onPress={() => quote.refetch()}>
                    <ThemedText color={BRAND.primary} className="text-sm font-bold">
                      إعادة المحاولة
                    </ThemedText>
                  </Pressable>
                </View>
              ) : (
                <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
                  {visible.map((o) => (
                    <RideOptionRow
                      key={o.id}
                      option={o}
                      selected={o.id === optionId}
                      onPress={setOptionId}
                    />
                  ))}
                  {vehicleType !== 'CAR' && visible.length > 0 ? (
                    <ThemedText color={BRAND.muted} className="pb-2 text-right text-xs">
                      لراكب واحد بس.
                    </ThemedText>
                  ) : null}
                  {noCaptains ? (
                    <ThemedText color={BRAND.muted} className="py-2 text-center text-sm">
                      مفيش كباتن متاحين دلوقتي. جرّب بعد شوية.
                    </ThemedText>
                  ) : null}
                </ScrollView>
              )}

              <View className="mb-3 mt-1 flex-row-reverse items-center justify-between">
                <View className="flex-row-reverse items-center gap-2">
                  <Ionicons name="cash-outline" size={18} color={BRAND.muted} />
                  <ThemedText className="text-[14px] font-bold">كاش</ThemedText>
                </View>
                <ThemedText color={BRAND.muted} className="text-xs">
                  بتدفع للكابتن في آخر الرحلة
                </ThemedText>
              </View>

              {createRide.isError ? (
                <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
                  تعذر إرسال الطلب. حاول مرة أخرى.
                </ThemedText>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canRequest }}
                disabled={!canRequest}
                onPress={request}
                className="h-[52px] items-center justify-center rounded-xl active:opacity-80"
                style={{ backgroundColor: canRequest ? BRAND.primary : BRAND.line }}>
                <ThemedText
                  color={canRequest ? BRAND.onPrimary : BRAND.muted}
                  className="text-base font-bold">
                  {createRide.isPending
                    ? 'جاري إرسال الطلب...'
                    : selected
                      ? `اطلب ${selected.name}`
                      : 'اطلب مشوار'}
                </ThemedText>
              </Pressable>
            </>
          ) : (
            <ThemedText color={BRAND.muted} className="mt-4 text-center text-sm">
              اختار وجهتك وهنعرضلك الأسعار.
            </ThemedText>
          )}
        </View>
      )}

      {/* Pickup: current location, a searched address, or a point on the map */}
      <DestinationSheet
        visible={sheet === 'pickup'}
        title="نقطة الاستلام"
        placeholder="ابحث عن مكان الاستلام"
        onClose={() => setSheet(null)}
        coords={userCoords}
        onUseCurrent={() => {
          setChosenPickup(null);
          setSheet(null);
        }}
        onSelect={(d) => {
          setChosenPickup(d);
          setSheet(null);
        }}
        onPickOnMap={startPickOnMap}
      />

      {/* Destination: search only */}
      <DestinationSheet
        visible={sheet === 'destination'}
        title="إلى فين؟"
        placeholder="ابحث عن شارع أو مكان"
        onClose={() => setSheet(null)}
        coords={pickup?.location ?? userCoords}
        onUseCurrent={() => {
          if (current) setDestination(current);
          setSheet(null);
        }}
        onSelect={(d) => {
          setDestination(d);
          setSheet(null);
        }}
      />
    </View>
  );
}
