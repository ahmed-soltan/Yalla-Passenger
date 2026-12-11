import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSavePlace } from '@/features/account/services/use-save-place';
import { ThemedText } from '@/features/account/ui/account-components';
import { useCreateOrder } from '@/features/store-order/services/use-create-order';
import { useCustomPlaceDeliveryQuote } from '@/features/store-order/services/use-delivery-quote';
import { useReverseGeocode } from '@/features/store-order/services/use-reverse-geocode';
import {
  AttachmentUploaders,
  DestinationSheet,
  OrderInput,
  RouteMap,
} from '@/features/store-order/ui/store-order-components';
import {
  photoHints,
  storeDeliveryHints,
  type Destination,
  type LatLng,
  type StoreDeliveryItem,
} from '@/entities/store-order/model/store-order-types';
import { parseStoreType, storeTypes } from '@/entities/stores/model/store-types';
import { useAppAlert } from '@/shared/ui/alert';
import { BRAND } from '@/shared/config/theme';
import { BRAND_MAP_STYLE } from '@/shared/config/map-style';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import { StatePanel } from '@/features/stores/ui/stores-components';

const route = (path: string) => path as never;
const num = new Intl.NumberFormat('ar-EG');
const SHEBIN: LatLng = { lat: 30.556, lng: 31.012 };
const toMap = (point: LatLng) => ({ latitude: point.lat, longitude: point.lng });
const addressOf = (place: Destination) => [place.label, place.subtitle].filter(Boolean).join('، ');

export function CustomStoreOrderPage({ rawType }: { rawType?: string | string[] }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const type = parseStoreType(rawType);
  const { data: location } = useGetUserLocation();
  const userCoords = useMemo(
    () => (location ? { lat: location.latitude, lng: location.longitude } : null),
    [location]
  );
  const [map, setMap] = useState<MapView | null>(null);
  const [center, setCenter] = useState<LatLng | null>(null);
  const mapPoint = center ?? userCoords ?? SHEBIN;
  useEffect(() => {
    if (map && userCoords && !center) {
      map.animateToRegion(
        { ...toMap(userCoords), latitudeDelta: 0.006, longitudeDelta: 0.006 },
        400
      );
    }
  }, [map, userCoords, center]);
  const pickupReverse = useReverseGeocode(mapPoint);
  const destinationReverse = useReverseGeocode(userCoords);
  const [stage, setStage] = useState<'map' | 'order'>('map');
  const [pickup, setPickup] = useState<Destination | null>(null);
  const [chosenDestination, setChosenDestination] = useState<Destination | null>(null);
  const [destinationSheetOpen, setDestinationSheetOpen] = useState(false);
  const [saveNameOpen, setSaveNameOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [items, setItems] = useState('');
  const [attachments, setAttachments] = useState<({ fileId: string; url: string } | null)[]>([
    null,
    null,
    null,
  ]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const savePlace = useSavePlace();
  const { show } = useAppAlert();
  const destination: Destination | null = useMemo(
    () =>
      userCoords
        ? {
            label: destinationReverse.data?.label ?? 'موقعك الحالي',
            subtitle: null,
            location: userCoords,
            source: 'current',
          }
        : null,
    [userCoords, destinationReverse.data]
  );
  const deliveryDestination = chosenDestination ?? destination;
  const quote = useCustomPlaceDeliveryQuote(pickup?.location ?? null, deliveryDestination);
  const createOrder = useCreateOrder();
  const attachmentFileIds = attachments
    .filter((attachment): attachment is { fileId: string; url: string } => !!attachment)
    .map((attachment) => attachment.fileId);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));

  const confirmMapPoint = () => {
    const selected: Destination = {
      label: pickupReverse.data?.label ?? 'مكان محدد على الخريطة',
      subtitle: pickupReverse.data?.formatted ?? null,
      location: mapPoint,
      source: 'map',
    };
    setPickup(selected);
    show('تحب تحفظ المكان؟', 'تقدر تحفظه في الأماكن المحفوظة عشان تستخدمه بعدين.', [
      {
        text: 'حفظ المكان',
        onPress: () => {
          setSaveName(selected.label.slice(0, 30));
          setSaveError(null);
          setSaveNameOpen(true);
        },
      },
      { text: 'مش دلوقتي', style: 'cancel', onPress: () => setStage('order') },
    ]);
  };

  const savePickedPlace = async () => {
    if (!pickup || saveName.trim().length < 2) return;
    setSaveError(null);
    try {
      await savePlace.mutateAsync({
        type: 'OTHER',
        name: saveName.trim(),
        address: addressOf(pickup),
        location: pickup.location,
      });
      setSaveNameOpen(false);
      setStage('order');
    } catch {
      setSaveError('تعذر حفظ المكان. حاول مرة أخرى.');
    }
  };

  const submit = () => {
    if (!type || !pickup || !deliveryDestination) return;
    createOrder.mutate(
      {
        serviceType: 'STORE_DELIVERY',
        storeCategory: type,
        pickup: { label: addressOf(pickup), location: pickup.location },
        destination: {
          label: deliveryDestination.label,
          location: deliveryDestination.location,
        },
        items: items
          .split('\n')
          .map((name): StoreDeliveryItem => ({ name: name.trim(), quantity: 1, unit: null }))
          .filter((item) => item.name.length > 0),
        customerInstructions: items.trim() || undefined,
        attachmentFileIds: attachmentFileIds.length ? attachmentFileIds : undefined,
        payments: [{ purpose: 'SERVICE_FEE', method: 'CASH' }],
      },
      {
        onSuccess: ({ orderId }) =>
          router.replace(route(`/(app)/orders/finding-captain?orderId=${orderId}`)),
      }
    );
  };

  if (!type) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        <StatePanel
          icon="alert-circle-outline"
          title="القسم ده مش متاح"
          message="رجّع تاني واختار من الخدمات."
          actionLabel="رجوع"
          onAction={goBack}
        />
      </View>
    );
  }

  const config = storeTypes[type];
  const hint = storeDeliveryHints[type];
  const canOrder =
    !!pickup &&
    !!deliveryDestination &&
    (items.trim().length > 0 || attachmentFileIds.length > 0) &&
    !!quote.data &&
    !createOrder.isPending;
  const fee = quote.data
    ? quote.data.freeDelivery
      ? 'توصيل مجاني'
      : `${num.format(quote.data.deliveryFeePiastres / 100)} ج.م`
    : null;

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      {stage === 'map' ? (
        <>
          <MapView
            ref={setMap}
            provider={PROVIDER_GOOGLE}
            customMapStyle={BRAND_MAP_STYLE}
            style={{ flex: 1 }}
            initialRegion={{
              ...toMap(mapPoint),
              latitudeDelta: 0.006,
              longitudeDelta: 0.006,
            }}
            onRegionChangeComplete={(region, details) =>
              details?.isGesture && setCenter({ lat: region.latitude, lng: region.longitude })
            }
            toolbarEnabled={false}
          />

          <View
            pointerEvents="none"
            className="absolute left-0 right-0 items-center"
            style={{ top: '50%', marginTop: -38 }}>
            <Ionicons name="location" size={44} color={BRAND.primary} />
            <View
              className="h-[6px] w-[14px] rounded-full"
              style={{ backgroundColor: 'rgba(0,0,0,0.22)', marginTop: -4 }}
            />
          </View>

          <View
            className="absolute left-0 right-0 flex-row-reverse items-center justify-between px-5"
            style={{ top: insets.top + 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="رجوع"
              onPress={goBack}
              className="h-11 w-11 items-center justify-center rounded-full"
              style={{ backgroundColor: BRAND.background }}>
              <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
            </Pressable>
            <View className="rounded-full px-4 py-2" style={{ backgroundColor: BRAND.dark }}>
              <ThemedText color="#FFFFFF" className="text-[13px] font-bold">
                حرّك الخريطة وحدد {config.title}
              </ThemedText>
            </View>
          </View>

          <View
            className="absolute bottom-0 left-0 right-0 rounded-t-[20px] px-5 pt-5"
            style={{
              backgroundColor: BRAND.background,
              borderTopWidth: 1,
              borderTopColor: BRAND.line,
              paddingBottom: insets.bottom + 12,
            }}>
            <ThemedText color={BRAND.muted} className="text-right text-xs">
              موقع المكان
            </ThemedText>
            <ThemedText className="mb-4 mt-1 text-right text-[17px] font-bold" numberOfLines={2}>
              {pickupReverse.isPending
                ? 'بنحدد العنوان...'
                : (pickupReverse.data?.label ?? 'مكان محدد على الخريطة')}
            </ThemedText>
            {pickupReverse.isError ? (
              <ThemedText color="#B8432A" className="mb-3 text-right text-xs">
                تعذر تحديد اسم العنوان، لكن تقدر تستخدم الموقع المحدد.
              </ThemedText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: pickupReverse.isPending }}
              disabled={pickupReverse.isPending}
              onPress={confirmMapPoint}
              className="h-[50px] items-center justify-center rounded-xl active:opacity-80"
              style={{
                backgroundColor: pickupReverse.isPending ? BRAND.line : BRAND.primary,
              }}>
              <ThemedText
                color={pickupReverse.isPending ? BRAND.muted : BRAND.onPrimary}
                className="text-base font-bold">
                تأكيد المكان
              </ThemedText>
            </Pressable>
          </View>
        </>
      ) : (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}>
            <View
              className="flex-row-reverse items-center gap-3 px-5 pb-4"
              style={{ paddingTop: insets.top + 8, borderBottomWidth: 1, borderColor: BRAND.line }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="رجوع"
                onPress={goBack}
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: BRAND.surface }}>
                <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
              </Pressable>
              <View className="flex-1">
                <ThemedText className="text-right text-xl font-bold">طلب من مكانك</ThemedText>
                <ThemedText color={BRAND.muted} className="text-right text-[13px]">
                  {config.title}
                </ThemedText>
              </View>
            </View>

            <View
              className="mx-5 pb-5 pt-5"
              style={{ borderBottomWidth: 1, borderColor: BRAND.line }}>
              <View className="mb-3 flex-row-reverse items-center justify-between">
                <ThemedText className="text-right text-lg font-bold">التوصيل</ThemedText>
                <Pressable accessibilityRole="button" onPress={() => setStage('map')}>
                  <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
                    تغيير المكان
                  </ThemedText>
                </Pressable>
              </View>
              {pickup ? (
                <RouteMap
                  pickup={pickup.location}
                  destination={deliveryDestination?.location ?? null}
                />
              ) : null}
              <View className="mt-4 flex-row-reverse gap-3">
                <View className="items-center pt-[6px]">
                  <View
                    className="h-[10px] w-[10px] rounded-full"
                    style={{ backgroundColor: BRAND.dark }}
                  />
                  <View className="my-1 w-[2px] flex-1" style={{ backgroundColor: BRAND.line }} />
                  <View className="h-[10px] w-[10px]" style={{ backgroundColor: BRAND.primary }} />
                </View>
                <View className="flex-1">
                  <ThemedText color={BRAND.muted} className="text-right text-xs">
                    الشراء من
                  </ThemedText>
                  <ThemedText className="text-right text-[15px] font-bold">
                    {pickup?.label}
                  </ThemedText>
                  <ThemedText color={BRAND.muted} className="text-right text-[13px]">
                    {pickup?.subtitle}
                  </ThemedText>
                  <View className="mt-4 flex-row-reverse items-center justify-between gap-3">
                    <View className="flex-1">
                      <ThemedText color={BRAND.muted} className="text-right text-xs">
                        التوصيل إلى
                      </ThemedText>
                      {deliveryDestination ? (
                        <>
                          <ThemedText
                            className="text-right text-[15px] font-bold"
                            numberOfLines={1}>
                            {deliveryDestination.source === 'current'
                              ? 'موقعي الحالي'
                              : deliveryDestination.label}
                          </ThemedText>
                          <ThemedText
                            color={BRAND.muted}
                            className="text-right text-[13px]"
                            numberOfLines={1}>
                            {deliveryDestination.source === 'current'
                              ? deliveryDestination.label
                              : deliveryDestination.subtitle}
                          </ThemedText>
                        </>
                      ) : (
                        <ThemedText color="#B8432A" className="text-right text-[15px] font-bold">
                          اختار عنوان التوصيل
                        </ThemedText>
                      )}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setDestinationSheetOpen(true)}
                      className="rounded-lg px-3 py-2"
                      style={{ backgroundColor: BRAND.surface }}>
                      <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
                        {deliveryDestination ? 'تغيير' : 'اختيار'}
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>

            <View className="mx-5 pb-4 pt-5">
              <ThemedText className="text-right text-lg font-bold">طلبك</ThemedText>
              <OrderInput
                label={hint.label}
                placeholder={hint.placeholder}
                value={items}
                onChange={setItems}
              />
              <AttachmentUploaders
                label={photoHints[type].label}
                hint={photoHints[type].hint}
                attachments={attachments}
                error={uploadError}
                onChange={(index, fileId, url) => {
                  setUploadError(null);
                  setAttachments((current) =>
                    current.map((value, i) => (i === index ? { fileId, url } : value))
                  );
                }}
                onError={() => setUploadError('تعذر رفع الصورة، حاول مرة أخرى.')}
              />
              <View
                className="mt-4 flex-row-reverse items-center justify-between rounded-xl px-4 py-3"
                style={{ backgroundColor: BRAND.surface }}>
                <ThemedText className="text-[14px] font-bold">الدفع</ThemedText>
                <ThemedText color={BRAND.muted} className="text-[13px]">
                  كاش عند الاستلام، تمن الطلب + رسوم التوصيل
                </ThemedText>
              </View>
            </View>
          </ScrollView>

          <View
            className="px-5 pt-3"
            style={{
              borderTopWidth: 1,
              borderTopColor: BRAND.line,
              paddingBottom: insets.bottom + 12,
              backgroundColor: BRAND.background,
            }}>
            {quote.isError ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => quote.refetch()}
                className="mb-2">
                <ThemedText color="#B8432A" className="text-right text-xs">
                  تعذر حساب رسوم التوصيل. اضغط للمحاولة مرة أخرى.
                </ThemedText>
              </Pressable>
            ) : null}
            <View className="mb-3 flex-row-reverse items-center justify-between">
              <ThemedText color={BRAND.muted} className="text-[13px]">
                رسوم التوصيل
              </ThemedText>
              {quote.isFetching ? (
                <ActivityIndicator size="small" color={BRAND.primary} />
              ) : (
                <ThemedText
                  color={quote.data?.freeDelivery ? BRAND.success : BRAND.text}
                  className="text-[15px] font-bold">
                  {fee ?? '—'}
                  {quote.data
                    ? `   (${num.format(quote.data.etaMin)}-${num.format(quote.data.etaMax)} دقيقة)`
                    : ''}
                </ThemedText>
              )}
            </View>
            {createOrder.isError ? (
              <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
                تعذر إرسال الطلب. حاول مرة أخرى.
              </ThemedText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canOrder }}
              disabled={!canOrder}
              onPress={submit}
              className="h-[52px] items-center justify-center rounded-xl active:opacity-80"
              style={{ backgroundColor: canOrder ? BRAND.primary : BRAND.line }}>
              <ThemedText
                color={canOrder ? BRAND.onPrimary : BRAND.muted}
                className="text-base font-bold">
                {createOrder.isPending ? 'جاري إرسال الطلب...' : 'اطلب كابتن'}
              </ThemedText>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}

      <DestinationSheet
        visible={destinationSheetOpen}
        onClose={() => setDestinationSheetOpen(false)}
        coords={userCoords}
        onUseCurrent={() => {
          setChosenDestination(null);
          setDestinationSheetOpen(false);
        }}
        onSelect={(selected) => {
          setChosenDestination(selected);
          setDestinationSheetOpen(false);
        }}
      />

      <Modal
        visible={saveNameOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSaveNameOpen(false)}>
        <View
          className="flex-1 justify-center px-6"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <View className="rounded-2xl p-5" style={{ backgroundColor: BRAND.background }}>
            <ThemedText className="mb-1 text-right text-lg font-bold">
              اسم المكان المحفوظ
            </ThemedText>
            <ThemedText color={BRAND.muted} className="mb-4 text-right text-xs" numberOfLines={2}>
              {pickup ? addressOf(pickup) : ''}
            </ThemedText>
            <TextInput
              value={saveName}
              onChangeText={setSaveName}
              placeholder="مثال: مطعم الحارة"
              placeholderTextColor={BRAND.muted}
              maxLength={30}
              autoFocus
              textAlign="right"
              accessibilityLabel="اسم المكان المحفوظ"
              style={{
                height: 48,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: BRAND.line,
                backgroundColor: BRAND.surface,
                paddingHorizontal: 12,
                color: BRAND.text,
                fontFamily: 'Cairo',
              }}
            />
            {saveError ? (
              <ThemedText color="#B8432A" className="mt-2 text-right text-xs">
                {saveError}
              </ThemedText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: saveName.trim().length < 2 || savePlace.isPending,
              }}
              disabled={saveName.trim().length < 2 || savePlace.isPending}
              onPress={savePickedPlace}
              className="mt-4 h-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor:
                  saveName.trim().length < 2 || savePlace.isPending ? BRAND.line : BRAND.primary,
              }}>
              <ThemedText
                color={
                  saveName.trim().length < 2 || savePlace.isPending ? BRAND.muted : BRAND.onPrimary
                }
                className="text-[15px] font-bold">
                {savePlace.isPending ? 'جاري الحفظ...' : 'حفظ ومتابعة'}
              </ThemedText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={savePlace.isPending}
              onPress={() => setSaveNameOpen(false)}
              className="mt-1 h-11 items-center justify-center">
              <ThemedText color={BRAND.muted} className="text-[15px] font-bold">
                إلغاء
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
