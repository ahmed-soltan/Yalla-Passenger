// features/restaurant-cart/ui/restaurant-cart-components.tsx
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import type { Destination } from '@/entities/store-order/model/store-order-types';
import type {
  AppliedOffer,
  CartLine,
  CartQuote,
} from '@/entities/restaurant-cart/model/restaurant-cart-types';
import {
  QuantityStepper,
  formatCount,
  formatPiastres,
} from '@/features/restaurant-menu/ui/restaurant-menu-components';
import { BRAND } from '@/shared/config/theme';

const DANGER = '#B8432A';

// ---------- One cart line ----------

export function CartLineRow({
  line,
  busy,
  onChangeQuantity,
  onRemove,
}: {
  line: CartLine;
  busy: boolean;
  onChangeQuantity: (line: CartLine, next: number) => void;
  onRemove: (line: CartLine) => void;
}) {
  const unavailable = line.issue === 'ITEM_UNAVAILABLE';
  return (
    <View
      accessible
      accessibilityLabel={`${formatCount(line.quantity)} ${line.name}، ${formatPiastres(line.lineTotalPiastres)}${unavailable ? '، مش متاح' : ''}`}
      className="py-4"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View className="flex-row-reverse items-start gap-3">
        <View className="flex-1">
          <ThemedText className="text-right text-[15px] font-bold">{line.name}</ThemedText>
          {line.options.length > 0 ? (
            <ThemedText color={BRAND.muted} className="mt-1 text-right text-[13px]">
              {line.options.map((option) => `${option.groupName}: ${option.name}`).join(' · ')}
            </ThemedText>
          ) : null}
          {line.notes ? (
            <ThemedText color={BRAND.muted} className="mt-1 text-right text-[13px]">
              {line.notes}
            </ThemedText>
          ) : null}
          <View className="mt-2 flex-row-reverse items-center gap-2">
            <ThemedText className="text-[15px] font-bold">
              {formatPiastres(line.lineTotalPiastres)}
            </ThemedText>
            {line.lineDiscountPiastres > 0 ? (
              <ThemedText color={BRAND.muted} className="text-[13px] line-through">
                {formatPiastres(line.lineSubtotalPiastres)}
              </ThemedText>
            ) : null}
          </View>
        </View>
        <QuantityStepper
          value={line.quantity}
          disabled={busy || unavailable}
          onChange={(n) => onChangeQuantity(line, n)}
        />
      </View>

      {unavailable ? (
        <View
          className="mt-3 flex-row-reverse items-center justify-between gap-3 rounded-xl px-3 py-2"
          style={{ backgroundColor: BRAND.surface }}>
          <ThemedText color={DANGER} className="flex-1 text-right text-[13px] font-bold">
            الصنف ده مش متاح دلوقتي. شيله عشان تكمّل الطلب.
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`شيل ${line.name}`}
            disabled={busy}
            onPress={() => onRemove(line)}
            hitSlop={8}
            className="min-h-[44px] justify-center px-2">
            <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
              شيل
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// ---------- Delivery address ----------

export function DeliveryRow({
  destination,
  loading,
  onChange,
}: {
  destination: Destination | null;
  loading: boolean;
  onChange: () => void;
}) {
  return (
    <View
      className="flex-row-reverse items-center justify-between gap-3 py-4"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View className="flex-1">
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          التوصيل إلى
        </ThemedText>
        {loading ? (
          <ThemedText color={BRAND.muted} className="text-right text-[15px]">
            بنحدد موقعك...
          </ThemedText>
        ) : destination ? (
          <ThemedText className="text-right text-[15px] font-bold" numberOfLines={2}>
            {destination.source === 'current'
              ? `موقعي الحالي، ${destination.label}`
              : destination.label}
          </ThemedText>
        ) : (
          <ThemedText color={DANGER} className="text-right text-[15px] font-bold">
            اختار عنوان التوصيل
          </ThemedText>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={destination ? 'غيّر عنوان التوصيل' : 'اختار عنوان التوصيل'}
        onPress={onChange}
        hitSlop={10}
        className="rounded-lg px-3 py-2"
        style={{ backgroundColor: BRAND.surface }}>
        <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
          {destination ? 'تغيير' : 'اختيار'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

// ---------- Totals (all from the backend quote) ----------

export function SummaryCard({
  quote,
  loading,
  appliedOffers,
}: {
  quote: CartQuote | undefined;
  loading: boolean;
  appliedOffers: AppliedOffer[];
}) {
  const row = 'flex-row-reverse items-center justify-between';
  return (
    <View className="mt-4 rounded-xl px-4 py-3" style={{ backgroundColor: BRAND.surface }}>
      {!quote ? (
        <View className="items-center py-3" accessibilityLabel="جاري حساب الإجمالي">
          {loading ? (
            <ActivityIndicator color={BRAND.primary} />
          ) : (
            <ThemedText color={BRAND.muted} className="text-[13px]">
              اختار عنوان التوصيل عشان نحسب الإجمالي.
            </ThemedText>
          )}
        </View>
      ) : (
        <>
          <View className={row}>
            <ThemedText color={BRAND.muted} className="text-[14px]">
              الأصناف
            </ThemedText>
            <ThemedText className="text-[14px]">
              {formatPiastres(quote.itemsSubtotalPiastres)}
            </ThemedText>
          </View>
          {quote.discountTotalPiastres > 0 ? (
            <View className="mt-2">
              <View className={row}>
                <ThemedText color={BRAND.muted} className="text-[14px]">
                  الخصم
                </ThemedText>
                <ThemedText color={BRAND.success} className="text-[14px] font-bold">
                  - {formatPiastres(quote.discountTotalPiastres)}
                </ThemedText>
              </View>
              {appliedOffers.map((offer) => (
                <ThemedText key={offer.offerId} color={BRAND.muted} className="text-right text-xs">
                  {offer.name}
                </ThemedText>
              ))}
            </View>
          ) : null}
          <View className={`mt-2 ${row}`}>
            <ThemedText color={BRAND.muted} className="text-[14px]">
              رسوم التوصيل
            </ThemedText>
            <ThemedText
              color={quote.freeDelivery ? BRAND.success : BRAND.text}
              className="text-[14px] font-bold">
              {quote.freeDelivery ? 'توصيل مجاني' : formatPiastres(quote.deliveryFeePiastres)}
            </ThemedText>
          </View>
          <View
            className={`mt-3 pt-3 ${row}`}
            style={{ borderTopWidth: 1, borderTopColor: BRAND.line }}>
            <ThemedText className="text-[16px] font-bold">الإجمالي</ThemedText>
            <ThemedText className="text-[16px] font-bold">
              {formatPiastres(quote.totalPiastres)}
            </ThemedText>
          </View>
          <ThemedText color={BRAND.muted} className="mt-2 text-right text-xs">
            الدفع كاش للكابتن عند الاستلام · التوصيل خلال {formatCount(quote.etaMin)}-
            {formatCount(quote.etaMax)} دقيقة
          </ThemedText>
        </>
      )}
    </View>
  );
}

// ---------- The price moved while the passenger was checking out ----------

export function PriceChangedBanner({ newTotalPiastres }: { newTotalPiastres: number }) {
  return (
    <View
      accessibilityRole="alert"
      className="mt-4 flex-row-reverse items-start gap-2 rounded-xl px-4 py-3"
      style={{ backgroundColor: 'rgba(184,67,42,0.08)' }}>
      <Ionicons name="alert-circle-outline" size={20} color={DANGER} />
      <ThemedText color={DANGER} className="flex-1 text-right text-[13px] font-bold">
        السعر اتغير. الإجمالي الجديد {formatPiastres(newTotalPiastres)}. اضغط تأكيد لو موافق.
      </ThemedText>
    </View>
  );
}

// ---------- Bottom bar ----------

export function OrderBar({
  label,
  totalPiastres,
  enabled,
  pending,
  error,
  onPress,
}: {
  label: string;
  totalPiastres: number | null;
  enabled: boolean;
  pending: boolean;
  error: string | null;
  onPress: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="px-5 pt-3"
      style={{
        borderTopWidth: 1,
        borderTopColor: BRAND.line,
        paddingBottom: insets.bottom + 12,
        backgroundColor: BRAND.background,
      }}>
      {error ? (
        <ThemedText
          color={DANGER}
          className="mb-2 text-right text-xs"
          accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !enabled, busy: pending }}
        disabled={!enabled}
        onPress={onPress}
        className="h-[52px] flex-row-reverse items-center justify-between rounded-xl px-4 active:opacity-80"
        style={{ backgroundColor: enabled ? BRAND.primary : BRAND.line }}>
        <ThemedText color={enabled ? BRAND.onPrimary : BRAND.muted} className="text-base font-bold">
          {pending ? 'جاري إرسال الطلب...' : label}
        </ThemedText>
        {totalPiastres !== null && !pending ? (
          <ThemedText
            color={enabled ? BRAND.onPrimary : BRAND.muted}
            className="text-base font-bold">
            {formatPiastres(totalPiastres)}
          </ThemedText>
        ) : null}
      </Pressable>
    </View>
  );
}
