// features/ride/ui/ride-components.tsx
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { ThemedText } from '@/features/account/ui/account-components';
import type { Destination } from '@/entities/store-order/model/store-order-types';
import type { RideOption, VehicleType } from '@/entities/ride/model/ride-types';
import { BRAND } from '@/shared/config/theme';

const num = new Intl.NumberFormat('ar-EG');
const money = (piasters: number) => `${num.format(piasters / 100)} ج.م`;

// ---------- Pickup and destination fields ----------

function Field({
  label,
  value,
  hint,
  loading,
  strong,
  onPress,
}: {
  label: string;
  value: string | null;
  hint: string;
  loading?: boolean;
  strong?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}، ${value ?? hint}`}
      onPress={onPress}
      className="flex-row-reverse items-center gap-3 py-3 active:opacity-60">
      <View className="flex-1">
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {label}
        </ThemedText>
        {loading ? (
          <ThemedText color={BRAND.muted} className="text-right text-[15px]">
            بنحدد موقعك...
          </ThemedText>
        ) : (
          <ThemedText
            color={value ? BRAND.text : strong ? BRAND.primary : BRAND.muted}
            className="text-right text-[15px] font-bold"
            numberOfLines={1}>
            {value ?? hint}
          </ThemedText>
        )}
      </View>
      <Ionicons name="chevron-back" size={18} color={BRAND.muted} />
    </Pressable>
  );
}

export function LocationFields({
  pickup,
  destination,
  pickupLoading,
  onPickup,
  onDestination,
}: {
  pickup: Destination | null;
  destination: Destination | null;
  pickupLoading: boolean;
  onPickup: () => void;
  onDestination: () => void;
}) {
  const pickupText = pickup
    ? pickup.source === 'current'
      ? `موقعي الحالي، ${pickup.label}`
      : pickup.label
    : null;
  return (
    <View className="flex-row-reverse gap-3 rounded-xl px-4" style={{ backgroundColor: BRAND.surface }}>
      <View className="items-center py-6">
        <View className="h-[10px] w-[10px] rounded-full" style={{ backgroundColor: BRAND.dark }} />
        <View className="my-1 w-[2px] flex-1" style={{ backgroundColor: BRAND.line }} />
        <View className="h-[10px] w-[10px]" style={{ backgroundColor: BRAND.primary }} />
      </View>
      <View className="flex-1">
        <Field
          label="من"
          value={pickupText}
          hint="اختار نقطة الاستلام"
          loading={pickupLoading}
          onPress={onPickup}
        />
        <View style={{ height: 1, backgroundColor: BRAND.line }} />
        <Field
          label="إلى"
          value={destination?.label ?? null}
          hint="إلى فين؟"
          strong
          onPress={onDestination}
        />
      </View>
    </View>
  );
}

// ---------- Vehicle type: car or motorcycle ----------

function VehicleIcon({ type, size, color }: { type: VehicleType; size: number; color: string }) {
  if (type === 'CAR') return <Ionicons name="car-outline" size={size} color={color} />;
  return (
    <MaterialCommunityIcons
      name={type === 'SCOOTER' ? 'moped' : 'motorbike'}
      size={size}
      color={color}
    />
  );
}

export type VehicleSummary = Record<VehicleType, { from: number | null }>; // cheapest fare among options with a captain

export function VehicleTabs({
  value,
  onChange,
  summary,
}: {
  value: VehicleType;
  onChange: (v: VehicleType) => void;
  summary: VehicleSummary;
}) {
  const tabs: { id: VehicleType; label: string }[] = [
    { id: 'CAR', label: 'عربية' },
    { id: 'MOTORCYCLE', label: 'موتوسيكل' },
    { id: 'SCOOTER', label: 'سكوتر' },
  ];
  return (
    <View className="flex-row-reverse gap-2">
      {tabs.map((t) => {
        const from = summary[t.id].from;
        const on = value === t.id;
        const none = from == null;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on, disabled: none }}
            disabled={none}
            onPress={() => onChange(t.id)}
            className="flex-1 items-center gap-1 rounded-xl px-2 py-3 active:opacity-80"
            style={{
              borderWidth: on ? 1.5 : 1,
              borderColor: on ? BRAND.primary : BRAND.line,
              backgroundColor: on ? BRAND.primarySoft : '#FFFFFF',
              opacity: none ? 0.5 : 1,
            }}>
            <VehicleIcon type={t.id} size={26} color={on ? BRAND.primary : BRAND.text} />
            <View className="items-center">
              <ThemedText className="text-center text-[14px] font-bold">{t.label}</ThemedText>
              <ThemedText color={BRAND.muted} className="text-center text-[11px]">
                {none ? 'مفيش كباتن' : `من ${money(from)}`}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Ride class ----------

export function RideOptionRow({
  option,
  selected,
  onPress,
}: {
  option: RideOption;
  selected: boolean;
  onPress: (id: string) => void;
}) {
  const none = option.etaSeconds == null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: none }}
      disabled={none}
      onPress={() => onPress(option.id)}
      className="mb-2 flex-row-reverse items-center gap-3 rounded-xl px-4 py-3 active:opacity-80"
      style={{
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? BRAND.primary : BRAND.line,
        backgroundColor: selected ? BRAND.primarySoft : '#FFFFFF',
        opacity: none ? 0.5 : 1,
      }}>
      <VehicleIcon
        type={option.vehicleType}
        size={28}
        color={selected ? BRAND.primary : BRAND.text}
      />
      <View className="flex-1">
        <ThemedText className="text-right text-base font-bold">{option.name}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {option.description}
          {none
            ? '، مفيش كباتن دلوقتي'
            : `، على بُعد ${num.format(Math.ceil((option.etaSeconds as number) / 60))} دقايق`}
        </ThemedText>
      </View>
      <ThemedText className="text-lg font-bold">{money(option.farePiastres)}</ThemedText>
    </Pressable>
  );
}

export function QuoteLoading() {
  return (
    <View className="items-center py-8">
      <ActivityIndicator color={BRAND.primary} />
      <ThemedText color={BRAND.muted} className="mt-2 text-sm">
        بنحسب الأجرة...
      </ThemedText>
    </View>
  );
}

// ---------- Choosing the pickup point on the map ----------

export function PickOnMapOverlay({
  address,
  loading,
  top,
  bottom,
  onConfirm,
  onCancel,
}: {
  address: string | null;
  loading: boolean;
  top: number;
  bottom: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      {/* The pin stays in the middle while the map moves under it */}
      <View
        pointerEvents="none"
        className="absolute left-0 right-0 items-center"
        style={{ top: '50%', marginTop: -44 }}>
        <Ionicons name="location" size={44} color={BRAND.primary} />
        <View
          className="h-[6px] w-[14px] rounded-full"
          style={{ backgroundColor: 'rgba(0,0,0,0.22)', marginTop: -4 }}
        />
      </View>

      <View pointerEvents="none" className="absolute left-0 right-0 items-center" style={{ top }}>
        <View className="rounded-full px-4 py-2" style={{ backgroundColor: BRAND.dark }}>
          <ThemedText color="#FFFFFF" className="text-[13px] font-bold">
            حرّك الخريطة لاختيار نقطة الاستلام
          </ThemedText>
        </View>
      </View>

      <View
        className="absolute bottom-0 left-0 right-0 rounded-t-[20px] px-5 pt-5"
        style={{
          backgroundColor: BRAND.background,
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: bottom + 12,
        }}>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          نقطة الاستلام
        </ThemedText>
        <ThemedText className="mb-4 mt-1 text-right text-[17px] font-bold" numberOfLines={2}>
          {loading || !address ? 'بنحدد العنوان...' : address}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: loading }}
          disabled={loading}
          onPress={onConfirm}
          className="h-[50px] items-center justify-center rounded-xl active:opacity-80"
          style={{ backgroundColor: loading ? BRAND.line : BRAND.primary }}>
          <ThemedText
            color={loading ? BRAND.muted : BRAND.onPrimary}
            className="text-base font-bold">
            تأكيد نقطة الاستلام
          </ThemedText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          className="mt-1 h-11 items-center justify-center">
          <ThemedText color={BRAND.muted} className="text-[15px] font-bold">
            رجوع
          </ThemedText>
        </Pressable>
      </View>
    </>
  );
}
