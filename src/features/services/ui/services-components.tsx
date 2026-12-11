// features/services/ui/services-components.tsx
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { rideTypes, type ServiceItem } from '@/features/services/constants/services-data';

// ---------- Ride hero ----------

export function RideHero({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="احجز مشوار"
      onPress={onPress}
      className="mx-5 active:opacity-90">
      <LinearGradient
        colors={[BRAND.primaryLight, BRAND.primary, BRAND.peach]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 26, padding: 18, overflow: 'hidden' }}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -40,
            bottom: -50,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: 'rgba(255,255,255,0.14)',
          }}
        />
        <View className="flex-row-reverse items-center justify-between gap-2">
          <View className="flex-1">
            <ThemedText color={BRAND.onPrimary} className="text-right text-2xl font-bold">
              محتاج مشوار؟
            </ThemedText>
            <ThemedText
              color={BRAND.onPrimary}
              className="mt-1 text-right text-sm"
              style={{ opacity: 0.9 }}>
              كابتن عندك في دقايق
            </ThemedText>
          </View>
          <View
            className="h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: BRAND.onPrimaryGlass }}>
            <Ionicons name="car-outline" size={28} color={BRAND.onPrimary} />
          </View>
        </View>
        <View className="mt-4 flex-row-reverse flex-wrap items-center gap-2">
          {rideTypes.map((t) => (
            <View
              key={t}
              className="rounded-full px-3 py-1"
              style={{ backgroundColor: BRAND.onPrimaryGlass }}>
              <ThemedText color={BRAND.onPrimary} className="text-xs font-bold">
                {t}
              </ThemedText>
            </View>
          ))}
          <View className="flex-1" />
          <View className="rounded-full bg-white px-4 py-2">
            <ThemedText color={BRAND.dark} className="text-sm font-bold">
              احجز دلوقتي
            </ThemedText>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

// ---------- Service tile ----------

export function ServiceTile({
  item,
  onPress,
}: {
  item: ServiceItem;
  onPress: (id: string) => void;
}) {
  const off = !item.enabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={off ? `${item.label}، قريبًا` : item.label}
      accessibilityState={{ disabled: off }}
      disabled={off}
      onPress={() => onPress(item.id)}
      className="min-h-[132px] items-end justify-between rounded-[22px] p-4 active:opacity-80"
      style={{
        width: '48.5%',
        backgroundColor: BRAND.surface,
        borderWidth: 1,
        borderColor: BRAND.line,
        opacity: off ? 0.6 : 1,
      }}>
      <View className="flex-row-reverse items-end justify-between">
        {/* Arch-shaped icon holder */}
        <View
          className="items-center justify-end pb-2"
          style={{
            width: 42,
            height: 48,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
            backgroundColor: BRAND.primarySoft,
          }}>
          <Ionicons name={item.icon} size={22} color={BRAND.primary} />
        </View>
        {off ? (
          <View className="rounded-full px-2 py-[1px]" style={{ backgroundColor: BRAND.line }}>
            <ThemedText color={BRAND.muted} className="text-[11px] font-bold">
              قريبًا
            </ThemedText>
          </View>
        ) : null}
      </View>
      <View>
        <ThemedText className="text-right text-base font-bold">{item.label}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {item.description}
        </ThemedText>
      </View>
    </Pressable>
  );
}
