// features/restaurant-cart/ui/restaurant-cart-page.tsx
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import type { Destination } from '@/entities/store-order/model/store-order-types';
import type { CartLine, CartQuote } from '@/entities/restaurant-cart/model/restaurant-cart-types';
// Reuses the existing address search and reverse geocoding of the store order flow.
import { DestinationSheet } from '@/features/store-order/ui/store-order-components';
import { useReverseGeocode } from '@/features/store-order/services/use-reverse-geocode';
import { useStoreDetails } from '@/features/store-order/services/use-store-details';
import { BRAND } from '@/shared/config/theme';
import {
  useCartQuote,
  useCreateMenuOrder,
  useRemoveCartItem,
  useRestaurantCart,
  useUpdateCartItem,
} from '../services/use-restaurant-cart';
import {
  CartLineRow,
  DeliveryRow,
  OrderBar,
  PriceChangedBanner,
  SummaryCard,
} from './restaurant-cart-components';

const route = (path: string) => path as never;

/** Anything the backend put in the PRICE_CHANGED error body (its exact place may vary). */
function quoteFromError(e: unknown): CartQuote | null {
  const err = e as
    | { quote?: CartQuote; details?: { quote?: CartQuote }; data?: { quote?: CartQuote } }
    | undefined;
  return err?.quote ?? err?.details?.quote ?? err?.data?.quote ?? null;
}

function messageFor(code: string | undefined): string {
  switch (code) {
    case 'STORE_CLOSED':
      return 'المطعم مقفول دلوقتي.';
    case 'CART_HAS_ISSUES':
      return 'في صنف مش متاح. شيله وكمّل.';
    case 'CART_EMPTY':
      return 'السلة فاضية.';
    default:
      return 'تعذر إرسال الطلب. حاول مرة أخرى.';
  }
}

/** Cart and checkout in one screen: lines, address, notes, totals, place the order. */
export function RestaurantCartPage({
  restaurantId,
  name,
}: {
  restaurantId: string;
  name?: string;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const cart = useRestaurantCart(restaurantId);
  const update = useUpdateCartItem(restaurantId);
  const remove = useRemoveCartItem(restaurantId);
  const createOrder = useCreateMenuOrder(restaurantId);

  const { data: loc } = useGetUserLocation();
  const userCoords = useMemo(() => (loc ? { lat: loc.latitude, lng: loc.longitude } : null), [loc]);
  const store = useStoreDetails(restaurantId, userCoords);
  const reverse = useReverseGeocode(userCoords);

  const [chosen, setChosen] = useState<Destination | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [changedQuote, setChangedQuote] = useState<CartQuote | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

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

  const quote = useCartQuote(restaurantId, destination?.location ?? null, cart.data?.updatedAt);
  const busy = update.isPending || remove.isPending;
  const lines = cart.data?.items ?? [];

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));

  const changeQuantity = (line: CartLine, next: number) => {
    setChangedQuote(null);
    if (next <= 0) remove.mutate(line.id);
    else update.mutate({ cartItemId: line.id, quantity: next });
  };

  const expectedTotal = changedQuote?.totalPiastres ?? quote.data?.totalPiastres ?? null;
  const canOrder =
    !!destination &&
    !!store.data &&
    !!cart.data?.canCheckout &&
    !!quote.data?.canCheckout &&
    expectedTotal !== null &&
    !createOrder.isPending;

  const submit = () => {
    if (!destination || !store.data || expectedTotal === null) return;
    setOrderError(null);
    createOrder.mutate(
      {
        restaurantId,
        storeCategory: store.data.category,
        pickup: {
          label: store.data.address,
          location: store.data.location,
        },
        destination: {
          label: destination.label,
          location: destination.location,
        },
        customerInstructions: instructions.trim() || undefined,
        expectedTotalPiastres: expectedTotal,
      },
      {
        onSuccess: ({ orderId }) =>
          router.replace(route(`/(app)/orders/finding-captain?orderId=${orderId}`)),
        onError: (e) => {
          const code = (e as { code?: string } | undefined)?.code;
          if (code === 'PRICE_CHANGED') {
            // Nothing was created. Show the new total and let the passenger confirm it.
            setChangedQuote(quoteFromError(e));
            cart.refetch();
            quote.refetch();
            return;
          }
          setOrderError(messageFor(code));
        },
      }
    );
  };

  const header = (
    <View className="px-5 pb-2" style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-row-reverse items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={goBack}
          hitSlop={8}
          className="h-[44px] w-[44px] items-center justify-center rounded-full"
          style={{ backgroundColor: BRAND.surface }}>
          <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
        </Pressable>
        <ThemedText className="flex-1 text-right text-lg font-bold">سلتك</ThemedText>
      </View>
      {name ? (
        <ThemedText color={BRAND.muted} className="mt-3 text-right text-[13px]">
          الطلب من <ThemedText className="text-[13px] font-bold">{name}</ThemedText>
        </ThemedText>
      ) : null}
    </View>
  );

  if (cart.isPending || store.isPending) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {header}
        <View className="flex-1 items-center justify-center" accessibilityLabel="جاري التحميل">
          <ActivityIndicator color={BRAND.primary} />
        </View>
      </View>
    );
  }

  if (cart.isError) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {header}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل السلة"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => cart.refetch()}
        />
      </View>
    );
  }

  if (store.isError) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {header}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل بيانات المطعم"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => store.refetch()}
        />
      </View>
    );
  }

  if (!cart.data || lines.length === 0) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {header}
        <StatePanel
          icon="cart-outline"
          title="السلة فاضية"
          message="ضيف أصناف من المنيو وارجع هنا."
          actionLabel="ارجع للمنيو"
          onAction={goBack}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ backgroundColor: BRAND.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}>
        {header}
        <View className="mx-5 mt-2">
          {lines.map((line) => (
            <CartLineRow
              key={line.id}
              line={line}
              busy={busy}
              onChangeQuantity={changeQuantity}
              onRemove={(l) => remove.mutate(l.id)}
            />
          ))}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="أضف أصناف تانية"
            onPress={goBack}
            className="my-3 h-[44px] items-center justify-center rounded-xl"
            style={{ borderWidth: 1, borderColor: BRAND.line }}>
            <ThemedText className="text-[14px] font-bold">أضف أصناف تانية</ThemedText>
          </Pressable>

          <DeliveryRow
            destination={destination}
            loading={!chosen && !!userCoords && reverse.isPending}
            onChange={() => setSheetOpen(true)}
          />

          <ThemedText className="mb-2 mt-4 text-right text-[15px] font-bold">
            ملاحظات للتوصيل
          </ThemedText>
          <TextInput
            value={instructions}
            onChangeText={setInstructions}
            placeholder="مثلًا: اتصل لما توصل"
            placeholderTextColor={BRAND.muted}
            multiline
            maxLength={300}
            textAlign="right"
            textAlignVertical="top"
            accessibilityLabel="ملاحظات للتوصيل"
            style={{
              minHeight: 64,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: BRAND.line,
              backgroundColor: BRAND.surface,
              padding: 12,
              color: BRAND.text,
              fontSize: 14,
              fontFamily: 'Cairo',
            }}
          />

          <SummaryCard
            quote={changedQuote ?? quote.data}
            loading={quote.isFetching}
            appliedOffers={cart.data.appliedOffers}
          />
          {changedQuote ? (
            <PriceChangedBanner newTotalPiastres={changedQuote.totalPiastres} />
          ) : null}
        </View>
      </ScrollView>

      <OrderBar
        label={changedQuote ? 'أكّد بالسعر الجديد' : 'اطلب كابتن'}
        totalPiastres={expectedTotal}
        enabled={canOrder}
        pending={createOrder.isPending}
        error={orderError}
        onPress={submit}
      />

      <DestinationSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        coords={userCoords}
        onUseCurrent={() => {
          setChosen(null);
          setSheetOpen(false);
          setChangedQuote(null);
        }}
        onSelect={(d) => {
          setChosen(d);
          setSheetOpen(false);
          setChangedQuote(null);
        }}
      />
    </KeyboardAvoidingView>
  );
}
