// features/store-order/ui/store-order-page.tsx
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { parseStoreType, storeTypes } from '@/entities/stores/model/store-types';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import {
  photoHints,
  storeDeliveryHints,
  type Destination,
  type StoreDeliveryItem,
} from '@/entities/store-order/model/store-order-types';
import {
  DestinationSheet,
  AttachmentUploaders,
  OrderInput,
  RouteMap,
  RouteRows,
  StoreHero,
} from '@/features/store-order/ui/store-order-components';
import { useStoreDetails } from '../services/use-store-details';
import { useReverseGeocode } from '../services/use-reverse-geocode';
import { useDeliveryQuote } from '../services/use-delivery-quote';
import { useCreateOrder } from '../services/use-create-order';
import { BRAND } from '@/shared/config/theme';
import { MenuEntryButton } from '@/features/restaurant-menu/ui/restaurant-menu-components';

const route = (path: string) => path as never;
const num = new Intl.NumberFormat('ar-EG');

export function StoreOrderPage({
  id,
  type: rawType,
  initialItems,
}: {
  id: string;
  type?: string | string[];
  initialItems?: string;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data: loc } = useGetUserLocation();
  const userCoords = useMemo(() => (loc ? { lat: loc.latitude, lng: loc.longitude } : null), [loc]);

  const store = useStoreDetails(id, userCoords);
  const reverse = useReverseGeocode(userCoords);

  // Destination: the customer's location by default, or an address they searched for.
  const [chosen, setChosen] = useState<Destination | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [items, setItems] = useState(initialItems ?? ''); // refilled when the customer reorders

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
  const destination = chosen ?? current;

  const hasMenu = store.data?.category === 'restaurants' && store.data.hasMenu;
  const quote = useDeliveryQuote(id, destination, store.isSuccess && !hasMenu);
  const createOrder = useCreateOrder();
  const [attachments, setAttachments] = useState<({ fileId: string; url: string } | null)[]>([
    null,
    null,
    null,
  ]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const attachmentFileIds = attachments
    .filter((attachment): attachment is { fileId: string; url: string } => !!attachment)
    .map((attachment) => attachment.fileId);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));

  // ----- Loading and error -----
  if (store.isPending) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: BRAND.background }}>
        <ActivityIndicator color={BRAND.primary} />
      </View>
    );
  }
  if (store.isError || !store.data) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل بيانات المحل"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => store.refetch()}
        />
      </View>
    );
  }

  const s = store.data;
  const type = parseStoreType(rawType) ?? s.category;
  const config = storeTypes[type];
  const hint = storeDeliveryHints[type];

  const canOrder =
    s.isOpen &&
    !!destination &&
    (items.trim().length > 0 || attachmentFileIds.length > 0) &&
    !!quote.data &&
    !createOrder.isPending;

  const submit = () => {
    if (!destination) return;
    createOrder.mutate(
      {
        serviceType: 'STORE_DELIVERY',
        storeId: s.id,
        pickup: { label: s.address, location: s.location },
        storeCategory: s.category,
        destination: { label: destination.label, location: destination.location },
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

  const fee = quote.data
    ? quote.data.freeDelivery
      ? 'توصيل مجاني'
      : `${num.format(quote.data.deliveryFeePiastres / 100)} ج.م`
    : null;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ backgroundColor: BRAND.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}>
        <StoreHero store={s} config={config} onBack={goBack} top={insets.top + 8} />

        {!s.isOpen ? (
          <View
            className="mx-5 mt-4 rounded-xl px-4 py-3"
            style={{ backgroundColor: 'rgba(184,67,42,0.08)' }}>
            <ThemedText color="#B8432A" className="text-right text-sm font-bold">
              المحل مقفول دلوقتي، مش هينفع تطلب منه.
            </ThemedText>
          </View>
        ) : null}

        {/* Delivery */}
        <View
          className="mx-5 pb-5 pt-5"
          style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
          <ThemedText className="mb-3 text-right text-lg font-bold">التوصيل</ThemedText>
          <RouteMap pickup={s.location} destination={destination?.location ?? null} />
          <RouteRows
            store={s}
            destination={destination}
            destinationLoading={!chosen && !!userCoords && reverse.isPending}
            onChange={() => setSheetOpen(true)}
          />
        </View>

        {!hasMenu ? (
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
              onChange={(i, fileId, url) => {
                setUploadError(null);
                setAttachments((cur) =>
                  cur.map((value, idx) => (idx === i ? { fileId, url } : value))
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
        ) : null}
      </ScrollView>

      {/* Bottom bar */}
      {hasMenu ? (
        <View
          className="px-5 pt-3"
          style={{
            borderTopWidth: 1,
            borderTopColor: BRAND.line,
            paddingBottom: insets.bottom + 12,
            backgroundColor: BRAND.background,
          }}>
          <MenuEntryButton
            onPress={() =>
              router.push(
                route(`/(app)/restaurants/${s.id}/menu?name=${encodeURIComponent(s.name)}`)
              )
            }
          />
        </View>
      ) : (
        <View
          className="px-5 pt-3"
          style={{
            borderTopWidth: 1,
            borderTopColor: BRAND.line,
            paddingBottom: insets.bottom + 12,
            backgroundColor: BRAND.background,
          }}>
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
      )}

      <DestinationSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        coords={userCoords}
        onUseCurrent={() => {
          setChosen(null);
          setSheetOpen(false);
        }}
        onSelect={(d) => {
          setChosen(d);
          setSheetOpen(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}
