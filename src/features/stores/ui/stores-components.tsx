// features/stores/ui/stores-components.tsx
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { type IconName } from '@/features/home/constants/home-data';
import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import {
  formatFee,
  formatEta,
  formatRating,
  type ApiStore,
  type StoreTypeConfig,
} from '@/entities/stores/model/store-types';
import type { StoreSort } from '@/features/stores/services/use-stores';

const num = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });
const formatDistance = (m: number) =>
  m < 1000 ? `${num.format(Math.round(m / 10) * 10)} متر` : `${num.format(m / 1000)} كم`;

// ---------- Store row ----------
// Flat list row: small photo on the side, text next to it, a hairline between rows.
// No card, no shadow, small corner radius.

export function StoreCard({
  store,
  config,
  onPress,
}: {
  store: ApiStore;
  config: StoreTypeConfig;
  onPress: (store: ApiStore) => void;
}) {
  const closed = !store.isOpen;
  const eta = formatEta(store.etaMin, store.etaMax);
  const fee = store.freeDelivery
    ? 'توصيل مجاني'
    : formatFee(store.deliveryFee);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={closed ? `${store.name}، مغلق دلوقتي` : store.name}
      accessibilityState={{ disabled: closed }}
      disabled={closed}
      onPress={() => onPress(store)}
      className="mx-5 flex-row-reverse gap-3 py-4 active:opacity-60"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line, opacity: closed ? 0.55 : 1 }}>
      {/* Photo */}
      <View
        className="h-[92px] w-[92px] overflow-hidden rounded-xl"
        style={{ backgroundColor: config.tint }}>
        {store.imageUrl ? (
          <Image
            source={{ uri: store.imageUrl }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Ionicons
              name={config.icon}
              size={34}
              color={BRAND.primary}
              style={{ opacity: 0.55 }}
            />
          </View>
        )}
      </View>

      {/* Text */}
      <View className="flex-1 justify-center">
        <View className="flex-row-reverse items-center justify-between gap-2">
          <ThemedText className="flex-1 text-right text-base font-bold" numberOfLines={1}>
            {store.name}
          </ThemedText>
          {store.rating != null ? (
            <View
              className="flex-row-reverse items-center gap-1 rounded-md px-[6px] py-[2px]"
              style={{ backgroundColor: BRAND.surface }}>
              <Ionicons name="star" size={11} color={BRAND.primary} />
              <ThemedText className="text-xs font-bold">{formatRating(store.rating)}</ThemedText>
            </View>
          ) : null}
        </View>

        {store.cuisine ? (
          <ThemedText color={BRAND.muted} className="text-right text-[13px]" numberOfLines={1}>
            {store.cuisine}
          </ThemedText>
        ) : null}

        <View className="mt-2 flex-row-reverse items-center gap-4">
          <View className="flex-row-reverse items-center gap-1">
            <Ionicons name="time-outline" size={14} color={BRAND.muted} />
            <ThemedText color={BRAND.muted} className="text-xs">
              {eta}
            </ThemedText>
          </View>
          <View className="flex-row-reverse items-center gap-1">
            <Ionicons name="location-outline" size={14} color={BRAND.muted} />
            <ThemedText color={BRAND.muted} className="text-xs">
              {formatDistance(store.distanceMeters)}
            </ThemedText>
          </View>
        </View>

        <ThemedText
          color={closed ? BRAND.muted : store.freeDelivery ? BRAND.success : BRAND.text}
          className="mt-1 text-right text-xs font-bold">
          {closed ? 'مغلق دلوقتي' : store.badge ? `${fee}، ${store.badge}` : fee}
        </ThemedText>
      </View>
    </Pressable>
  );
}

// ---------- Sort and filter chips ----------

const sorts: { id: StoreSort; label: string; icon: IconName }[] = [
  { id: 'distance', label: 'الأقرب', icon: 'navigate-outline' },
  { id: 'rating', label: 'الأعلى تقييمًا', icon: 'star-outline' },
  { id: 'eta', label: 'الأسرع', icon: 'flash-outline' },
];

function Chip({
  label,
  icon,
  on,
  onPress,
}: {
  label: string;
  icon: IconName;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className="flex-row-reverse items-center gap-2 rounded-full px-4 py-[10px] active:opacity-80"
      style={{
        backgroundColor: on ? BRAND.primary : '#FFFFFF',
        borderWidth: 1,
        borderColor: on ? BRAND.primary : BRAND.line,
      }}>
      <Ionicons name={icon} size={15} color={on ? BRAND.onPrimary : BRAND.muted} />
      <ThemedText color={on ? BRAND.onPrimary : BRAND.text} className="text-[13px] font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function FilterBar({
  sort,
  onSort,
  openNow,
  onOpenNow,
}: {
  sort: StoreSort;
  onSort: (s: StoreSort) => void;
  openNow: boolean;
  onOpenNow: () => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        gap: 8,
        paddingVertical: 14,
        direction: 'rtl',
        alignItems: 'center',
      }}>
      {sorts.map((s) => (
        <Chip
          key={s.id}
          label={s.label}
          icon={s.icon}
          on={sort === s.id}
          onPress={() => onSort(s.id)}
        />
      ))}
      <View style={{ width: 1, backgroundColor: BRAND.line, marginHorizontal: 2 }} />
      <Chip label="مفتوح دلوقتي" icon="time-outline" on={openNow} onPress={onOpenNow} />
    </ScrollView>
  );
}

// ---------- States ----------

export function StoreSkeleton() {
  return (
    <View>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          className="mx-5 flex-row-reverse gap-3 py-4"
          style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
          <View className="h-[92px] w-[92px] rounded-xl" style={{ backgroundColor: BRAND.line }} />
          <View className="flex-1 justify-center items-start gap-2">
            <View className="h-4 w-40 rounded-full" style={{ backgroundColor: BRAND.line }} />
            <View className="h-3 w-24 rounded-full" style={{ backgroundColor: BRAND.line }} />
            <View className="h-3 w-32 rounded-full" style={{ backgroundColor: BRAND.line }} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function StatePanel({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="mx-8 mt-12 items-center">
      <View
        className="h-20 w-20 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <Ionicons name={icon} size={34} color={BRAND.primary} />
      </View>
      <ThemedText className="mt-5 text-center text-lg font-bold">{title}</ThemedText>
      <ThemedText color={BRAND.muted} className="mt-1 text-center text-sm">
        {message}
      </ThemedText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          className="mt-6 h-12 items-center justify-center rounded-full px-8 active:opacity-80"
          style={{ backgroundColor: BRAND.primary }}>
          <ThemedText color={BRAND.onPrimary} className="text-[15px] font-bold">
            {actionLabel}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}
