// features/orders/ui/orders-components.tsx
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import {
  formatMoney,
  formatWhen,
  typeIcon,
  type ActivityItem,
} from '@/entities/orders/model/orders-data';
import { serviceCopy } from '@/entities/tracking/model/service-config';

// ---------- Current / Past switch ----------

export function ScopeTabs({
  value,
  onChange,
  activeCount,
}: {
  value: 'active' | 'past';
  onChange: (v: 'active' | 'past') => void;
  activeCount: number;
}) {
  const tabs = [
    { id: 'active' as const, label: 'الحالية' },
    { id: 'past' as const, label: 'السابقة' },
  ];
  return (
    <View
      className="mx-5 mt-4 flex-row-reverse gap-6"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      {tabs.map((t) => {
        const on = value === t.id;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(t.id)}
            className="flex-row-reverse items-center gap-2 py-3"
            style={{
              borderBottomWidth: 2,
              borderBottomColor: on ? BRAND.primary : 'transparent',
              marginBottom: -1,
            }}>
            <ThemedText color={on ? BRAND.text : BRAND.muted} className="text-base font-bold">
              {t.label}
            </ThemedText>
            {t.id === 'active' && activeCount > 0 ? (
              <View
                className="h-5 min-w-5 items-center justify-center rounded-full px-1"
                style={{ backgroundColor: BRAND.primary }}>
                <ThemedText color={BRAND.onPrimary} className="text-[11px] font-bold">
                  {activeCount}
                </ThemedText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Type filter ----------

export type TypeFilter = 'all' | 'RIDE' | 'STORE_DELIVERY' | 'PARCEL';

export function FilterChips({
  value,
  onChange,
}: {
  value: TypeFilter;
  onChange: (v: TypeFilter) => void;
}) {
  const chips: { id: TypeFilter; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'RIDE', label: 'مشاوير' },
    { id: 'STORE_DELIVERY', label: 'طلبات' },
    { id: 'PARCEL', label: 'طرود' },
  ];
  return (
    <View className="mx-5 mb-2 mt-4 flex-row-reverse gap-2">
      {chips.map((c) => {
        const on = value === c.id;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(c.id)}
            className="rounded-full px-4 py-2"
            style={{
              backgroundColor: on ? BRAND.dark : BRAND.surface,
              borderWidth: 1,
              borderColor: on ? BRAND.dark : BRAND.line,
            }}>
            <ThemedText color={on ? '#FFFFFF' : BRAND.text} className="text-[13px] font-bold">
              {c.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Current order ----------

export function ActiveCard({
  item,
  onTrack,
}: {
  item: ActivityItem;
  onTrack: (id: string) => void;
}) {
  const copy = serviceCopy[item.serviceType];
  return (
    <View
      className="mx-5 mb-3 rounded-[22px] p-4"
      style={{ backgroundColor: BRAND.surface, borderWidth: 1, borderColor: BRAND.line }}>
      <View className="flex-row-reverse items-center gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: BRAND.primarySoft }}>
          <Ionicons name={typeIcon[item.serviceType]} size={22} color={BRAND.primary} />
        </View>
        <View className="flex-1">
          <ThemedText className="text-right text-base font-bold">{item.title}</ThemedText>
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            {item.subtitle}
          </ThemedText>
        </View>
        <ThemedText className="text-base font-bold">
          {item.serviceType === 'STORE_DELIVERY' ? 'توصيل ' : ''}
          {formatMoney(item.totalPiastres)}
        </ThemedText>
      </View>

      <View className="mb-2 mt-4 flex-row-reverse items-center gap-2">
        <View className="h-2 w-2 rounded-full" style={{ backgroundColor: BRAND.primary }} />
        <ThemedText className="flex-1 text-right text-sm font-bold">
          {copy.statusText[item.status]}
        </ThemedText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`تتبع ${item.title}`}
        onPress={() => onTrack(item.id)}
        className="mt-4 h-11 items-center justify-center rounded-2xl active:opacity-80"
        style={{ backgroundColor: BRAND.primary }}>
        <ThemedText color={BRAND.onPrimary} className="text-[15px] font-bold">
          تتبع
        </ThemedText>
      </Pressable>
    </View>
  );
}

// ---------- Past order ----------

export function PastRow({
  item,
  onPress,
  onRepeat,
}: {
  item: ActivityItem;
  onPress: (id: string) => void;
  onRepeat: (id: string) => void;
}) {
  const cancelled = item.status === 'CANCELLED';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(item.id)}
      className="mx-5 flex-row-reverse items-center gap-3 py-3 active:opacity-70"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.surface }}>
        <Ionicons
          name={typeIcon[item.serviceType]}
          size={21}
          color={cancelled ? BRAND.muted : BRAND.primary}
        />
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{item.title}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {item.subtitle}، {formatWhen(item.createdAt)}
        </ThemedText>
        {!cancelled && item.serviceType !== 'PARCEL' ? (
          <Pressable accessibilityRole="button" onPress={() => onRepeat(item.id)} hitSlop={8}>
            <ThemedText color={BRAND.primary} className="mt-1 text-right text-xs font-bold">
              {item.serviceType === 'RIDE' ? 'احجز تاني' : 'اطلب تاني'}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
      <View className="items-end gap-1">
        {!cancelled ? (
          <ThemedText className="text-[15px] font-bold">
            {item.serviceType === 'STORE_DELIVERY' ? 'توصيل ' : ''}
            {formatMoney(item.totalPiastres)}
          </ThemedText>
        ) : null}
        <View
          className="rounded-full px-3 py-[1px]"
          style={{ backgroundColor: cancelled ? BRAND.line : BRAND.successBg }}>
          <ThemedText
            color={cancelled ? BRAND.muted : BRAND.success}
            className="text-[11px] font-bold">
            {serviceCopy[item.serviceType].statusText[item.status]}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

// ---------- States ----------

export function SkeletonRows() {
  return (
    <View>
      {[0, 1, 2].map((i) => (
        <View key={i} className="mx-5 flex-row-reverse items-center gap-3 py-4">
          <View className="h-11 w-11 rounded-full" style={{ backgroundColor: BRAND.line }} />
          <View className="flex-1 gap-2">
            <View className="h-4 w-40 rounded-full" style={{ backgroundColor: BRAND.line }} />
            <View className="h-3 w-24 rounded-full" style={{ backgroundColor: BRAND.line }} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="mx-8 mt-14 items-center">
      <View
        className="h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <Ionicons name="receipt-outline" size={28} color={BRAND.primary} />
      </View>
      <ThemedText className="mt-4 text-center text-lg font-bold">{title}</ThemedText>
      <ThemedText color={BRAND.muted} className="mt-1 text-center text-sm">
        {message}
      </ThemedText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          className="mt-5 h-12 items-center justify-center rounded-2xl px-8 active:opacity-80"
          style={{ backgroundColor: BRAND.primary }}>
          <ThemedText color={BRAND.onPrimary} className="text-[15px] font-bold">
            {actionLabel}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}
