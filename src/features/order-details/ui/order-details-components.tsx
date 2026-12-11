// features/order-details/ui/order-details-components.tsx
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import {
  statusInfo,
  type FareLine,
  type OrderDetails,
} from '@/entities/order-details/model/order-details-types';

const num = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });
const when = new Intl.DateTimeFormat('ar-EG', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export const money = (piasters: number) => `${num.format(piasters / 100)} ج.م`;
export const formatWhen = (iso: string) => when.format(new Date(iso));

// ---------- Layout helpers ----------

export function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="mx-5 py-5" style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      {title ? (
        <ThemedText className="mb-3 text-right text-base font-bold">{title}</ThemedText>
      ) : null}
      {children}
    </View>
  );
}

export function StatusTag({ status }: { status: OrderDetails['status'] }) {
  const { label, tone } = statusInfo[status];
  const bg =
    tone === 'done' ? BRAND.successBg : tone === 'cancelled' ? BRAND.line : BRAND.primarySoft;
  const fg = tone === 'done' ? BRAND.success : tone === 'cancelled' ? BRAND.muted : BRAND.primary;
  return (
    <View className="rounded-full px-3 py-[3px]" style={{ backgroundColor: bg }}>
      <ThemedText color={fg} className="text-xs font-bold">
        {label}
      </ThemedText>
    </View>
  );
}

// ---------- Header ----------

export function Summary({ order }: { order: OrderDetails }) {
  return (
    <View
      className="mx-5 pb-5 pt-2"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View className="flex-row-reverse items-center justify-between">
        <ThemedText className="text-right text-2xl font-bold">{order.title}</ThemedText>
        <StatusTag status={order.status} />
      </View>
      <ThemedText color={BRAND.muted} className="mt-1 text-right text-[13px]">
        {formatWhen(order.createdAt)}
      </ThemedText>
      <ThemedText
        color={BRAND.muted}
        className="mt-[2px] text-right text-[13px]"
        style={{ writingDirection: 'ltr', textAlign: 'right' }}>
        {order.orderNumber}
      </ThemedText>
    </View>
  );
}

// ---------- Route ----------

export function RouteBlock({ pickup, destination }: { pickup: string; destination: string }) {
  return (
    <View className="flex-row-reverse gap-3">
      <View className="items-center pt-[6px]">
        <View className="h-[10px] w-[10px] rounded-full" style={{ backgroundColor: BRAND.dark }} />
        <View className="my-1 w-[2px] flex-1" style={{ backgroundColor: BRAND.line }} />
        <View className="h-[10px] w-[10px]" style={{ backgroundColor: BRAND.primary }} />
      </View>
      <View className="flex-1">
        <View className="pb-4">
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            من
          </ThemedText>
          <ThemedText className="text-right text-[15px] font-bold">{pickup}</ThemedText>
        </View>
        <View>
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            إلى
          </ThemedText>
          <ThemedText className="text-right text-[15px] font-bold">{destination}</ThemedText>
        </View>
      </View>
    </View>
  );
}

// ---------- Items (store orders) ----------

export function ItemsBox({ text }: { text: string }) {
  return (
    <View className="rounded-xl px-4 py-3" style={{ backgroundColor: BRAND.surface }}>
      <ThemedText className="text-right text-[15px] leading-7">{text}</ThemedText>
    </View>
  );
}

// ---------- Captain ----------

export function CaptainBlock({
  captain,
  myRating,
}: {
  captain: NonNullable<OrderDetails['captain']>;
  myRating: number | null;
}) {
  return (
    <View className="flex-row-reverse items-center gap-3">
      <View
        className="h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <ThemedText color={BRAND.primary} className="text-lg font-bold">
          {captain.name.charAt(0)}
        </ThemedText>
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-base font-bold">{captain.name}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-[13px]">
          {captain.vehicle}
        </ThemedText>
        <View
          className="mt-1 self-end rounded-md px-2 py-[1px]"
          style={{ borderWidth: 1.5, borderColor: BRAND.dark }}>
          <ThemedText className="text-xs font-bold">{captain.plate}</ThemedText>
        </View>
      </View>
      {myRating != null ? (
        <View className="items-center">
          <View className="flex-row-reverse items-center gap-1">
            <Ionicons name="star" size={14} color={BRAND.primary} />
            <ThemedText className="text-sm font-bold">{num.format(myRating)}</ThemedText>
          </View>
          <ThemedText color={BRAND.muted} className="text-[11px]">
            تقييمك
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

// ---------- Fare ----------

function Line({ line }: { line: FareLine }) {
  const discount = line.kind === 'discount';
  return (
    <View className="flex-row-reverse items-center justify-between py-[6px]">
      <ThemedText color={BRAND.muted} className="text-[14px]">
        {line.label}
      </ThemedText>
      <ThemedText color={discount ? BRAND.success : BRAND.text} className="text-[14px] font-bold">
        {discount ? '−' : ''}
        {money(line.amountPiastres)}
      </ThemedText>
    </View>
  );
}

export function FareBlock({ order }: { order: OrderDetails }) {
  const { fare, payments, status, serviceType } = order;
  const payment = payments.find((item) => item.purpose === 'SERVICE_FEE') ?? payments[0];
  if (status === 'CANCELLED' || fare.lines.length === 0 || !payment) return null;
  const isRide = serviceType === 'RIDE';
  const isParcel = serviceType === 'PARCEL';

  return (
    <>
      {/* A single line would just repeat the total, so only list lines when there is a breakdown. */}
      {fare.lines.length > 1 ? fare.lines.map((l) => <Line key={l.label} line={l} />) : null}
      <View
        className="mt-2 flex-row-reverse items-center justify-between pt-3"
        style={{ borderTopWidth: fare.lines.length > 1 ? 1 : 0, borderTopColor: BRAND.line }}>
        <ThemedText className="text-base font-bold">
          {isRide ? 'الإجمالي' : isParcel ? 'رسوم الشحن' : 'رسوم التوصيل'}
        </ThemedText>
        <ThemedText className="text-xl font-bold">{money(fare.totalPiastres)}</ThemedText>
      </View>
      <View className="mt-3 flex-row-reverse items-center gap-2">
        <Ionicons name="cash-outline" size={16} color={BRAND.muted} />
        <ThemedText color={BRAND.muted} className="flex-1 text-right text-[13px]">
          {isRide
            ? payment.paid
              ? 'دفعت كاش'
              : 'الدفع كاش في آخر الرحلة'
            : isParcel
              ? payment.paid
                ? 'دفعت كاش'
                : 'رسوم الشحن بتدفعها كاش للكابتن.'
              : 'تمن المنتجات بتدفعه للكابتن كاش حسب الفاتورة اللي هيورهالك، غير رسوم التوصيل.'}
        </ThemedText>
      </View>
    </>
  );
}

// ---------- Buttons ----------

export function ActionButton({
  label,
  icon,
  onPress,
  primary,
}: {
  label: string;
  icon?: 'refresh' | 'star' | 'navigate' | 'help-buoy';
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="h-[50px] flex-row-reverse items-center justify-center gap-2 rounded-xl active:opacity-80"
      style={
        primary ? { backgroundColor: BRAND.primary } : { borderWidth: 1, borderColor: BRAND.line }
      }>
      {icon ? (
        <Ionicons name={icon} size={18} color={primary ? BRAND.onPrimary : BRAND.text} />
      ) : null}
      <ThemedText color={primary ? BRAND.onPrimary : BRAND.text} className="text-[15px] font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}
