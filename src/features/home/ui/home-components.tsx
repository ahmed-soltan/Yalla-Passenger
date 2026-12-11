import { Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/ui/text';
import {
  getCategoryLabel,
  getDeliveryInfo,
  getStoreDistance,
  getStoreVisual,
  type IconName,
} from '@/features/home/constants/home-data';
import { formatRating, type ApiStore } from '@/entities/stores/model/store-types';
import { BRAND } from '@/shared/config/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';

const softShadow = {
  shadowColor: '#963C14',
  shadowOpacity: 0.14,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 12 },
  elevation: 6,
};

// ---------- Header with greeting and search ----------

type HomeHeaderProps = {
  name: string;
  address: string;
  onNotificationsPress: () => void;
  onSearchPress: () => void;
  onFilterPress: () => void;
};

export function HomeHeader({
  name,
  address,
  onNotificationsPress,
  onSearchPress,
  onFilterPress,
}: HomeHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={['#F2895F', BRAND.primary, '#F3A57C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingTop: insets.top + 12, paddingBottom: 26, paddingHorizontal: 20 }}>
      <View className="flex-row-reverse items-center justify-between">
        <View className="flex-row-reverse items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-full border-2 border-white/70 bg-white/25">
            <Text className="text-lg font-bold text-white">{name.charAt(0)}</Text>
          </View>
          <View>
            <Text className="text-right text-xs text-white/85">موقعك الحالي</Text>
            <View className="flex-row-reverse items-center gap-1">
              <Text className="line-clamp-1 w-full max-w-56 font-bold text-white">{address}</Text>
            </View>
          </View>
        </View>
        <View className="flex-row-reverse gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="الإشعارات"
            onPress={onNotificationsPress}
            className="h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/25">
            <Ionicons name="notifications-outline" size={20} color="#fff" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="البحث"
            onPress={onSearchPress}
            className="h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/25">
            <Ionicons name="search-outline" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>

      <View className="my-14 items-center">
        <Text className="text-4xl font-bold text-white">أهلاً يا {name}</Text>
        <Text className="mt-1 text-base text-white/90">تحب نجيبلك إيه النهارده؟</Text>
      </View>
    </LinearGradient>
  );
}

// ---------- Ride and delivery panel ----------

type ServiceTileProps = {
  icon: IconName;
  title: string;
  subtitle: string;
  dark?: boolean;
  onPress: () => void;
};

function ServiceTile({ icon, title, subtitle, dark, onPress }: ServiceTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`h-[96px] flex-1 justify-between rounded-[20px] border p-3 active:opacity-80 ${
        dark ? 'border-[#1F2933] bg-[#1F2933]' : 'border-border bg-white'
      }`}>
      <Ionicons name={icon} size={22} color={dark ? '#F5F1E8' : BRAND.dark} />
      <View>
        <Text className={`text-right text-base font-bold ${dark ? 'text-[#F5F1E8]' : ''}`}>
          {title}
        </Text>
        <Text className={`text-right text-xs ${dark ? 'text-[#B8BDC3]' : 'text-muted-foreground'}`}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

export function ServicePanel({
  onRidePress,
  onDeliveryPress,
}: {
  onRidePress: () => void;
  onDeliveryPress: () => void;
}) {
  return (
    <View className="mx-5 -mt-10 rounded-[28px] bg-white/85 p-4" style={softShadow}>
      <View className="mb-3 flex-row-reverse items-center justify-between">
        <Text className="text-base font-bold">اختار خدمتك</Text>
        <Text className="text-xs text-muted-foreground">الأكثر طلبًا</Text>
      </View>
      <View className="flex-row-reverse gap-3">
        <ServiceTile
          icon="car-outline"
          title="مشوار"
          subtitle="كابتن في ٤ دقائق"
          onPress={onRidePress}
        />
        <ServiceTile
          dark
          icon="cube-outline"
          title="توصيل طلبات"
          subtitle="أكل وبقالة وأدوية"
          onPress={onDeliveryPress}
        />
      </View>
    </View>
  );
}

// ---------- Service chips ----------

export function ServiceChips({
  items,
  onPress,
}: {
  items: { id: string; label: string; icon: IconName }[];
  onPress: (id: string) => void;
}) {
  return (
    <View className="mx-5 mt-4 flex-row-reverse flex-wrap gap-2">
      {items.map((s) => (
        <Pressable
          key={s.id}
          accessibilityRole="button"
          onPress={() => onPress(s.id)}
          className="flex-row-reverse items-center gap-2 rounded-full border border-[#EFE8DB] bg-white px-3 py-2 active:opacity-70">
          <Ionicons name={s.icon} size={16} color={BRAND.primary} />
          <Text className="text-xs font-bold">{s.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ---------- Promo banner ----------

export function PromoBanner({ onPress }: { onPress: () => void }) {
  return (
    <LinearGradient
      colors={['#46928A', BRAND.tealDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        marginHorizontal: 20,
        marginTop: 16,
        borderRadius: 24,
        padding: 18,
        overflow: 'hidden',
      }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -30,
          bottom: -40,
          width: 130,
          height: 130,
          borderRadius: 65,
          backgroundColor: 'rgba(255,255,255,0.12)',
        }}
      />
      <Text className="text-right text-xl font-bold text-white">خصم ٣٠٪ على أول طلب</Text>
      <Text className="mb-3 mt-1 text-right text-sm text-white/85">بيتطبق تلقائي وقت التأكيد</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        className="self-end rounded-full bg-white px-4 py-2 active:opacity-80">
        <Text className="text-sm font-bold text-[#1F2933]">استخدمه دلوقتي</Text>
      </Pressable>
    </LinearGradient>
  );
}

// ---------- Sections ----------

export function SectionHeader({
  title,
  onActionPress,
}: {
  title: string;
  onActionPress?: () => void;
}) {
  return (
    <View className="mx-5 mb-2 mt-6 flex-row-reverse items-center justify-between">
      <Text className="text-lg font-bold">{title}</Text>
      {onActionPress ? (
        <Pressable accessibilityRole="button" onPress={onActionPress}>
          <Text className="text-sm font-bold text-primary">عرض الكل</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function RestaurantCard({ item, onPress }: { item: ApiStore; onPress: (id: string) => void }) {
  const visual = getStoreVisual(item);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(item.id)}
      className="w-[158px] rounded-[22px] bg-white p-2 pb-3 active:opacity-90"
      style={{
        shadowColor: '#1F2933',
        shadowOpacity: 0.09,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      }}>
      <LinearGradient
        colors={visual.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 96,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8,
        }}>
        <Text
          style={{
            fontSize: 46,
            lineHeight: 72,
            height: 56,
            includeFontPadding: true,
            textAlign: 'center',
            textAlignVertical: 'center',
          }}>
          {visual.emoji}
        </Text>
        <View className="absolute right-2 top-2 flex-row-reverse items-center gap-1 rounded-full bg-white px-2 py-[1px]">
          <Ionicons name="star" size={11} color="#C9A44C" />
          <Text className="text-[11px] font-bold">{formatRating(item.rating)}</Text>
        </View>

        <View
          className="absolute left-2 top-2 rounded-full px-2 py-1"
          style={{
            backgroundColor: item.isOpen ? '#DCEBE8' : '#FBE4E4',
          }}>
          <Text
            className="text-[10px] font-bold"
            style={{
              fontFamily: 'Cairo',
              color: item.isOpen ? '#2B6159' : '#A33131',
            }}>
            {item.isOpen ? 'مفتوح' : 'مغلق'}
          </Text>
        </View>
      </LinearGradient>

      <View className="px-1">
        <Text className="text-right text-sm font-bold">{item.name}</Text>

        <Text className="text-right text-xs text-muted-foreground" numberOfLines={1}>
          {getCategoryLabel(item)}
        </Text>

        <Text
          className="mt-[2px] text-right text-[11px] font-bold text-secondary"
          numberOfLines={1}>
          {getDeliveryInfo(item)}
        </Text>
      </View>
    </Pressable>
  );
}

export function RestaurantList({
  items,
  onPress,
}: {
  items: ApiStore[];
  onPress: (id: string) => void;
}) {
  const ref = useRef<ScrollView>(null);

  return (
    <View className="items-start justify-start">
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        // The app lays rows out right to left by hand, so start at the right edge.
        onContentSizeChange={() => ref.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{
          flexDirection: 'row-reverse',
          gap: 8,
          paddingHorizontal: 20,
          justifyContent: 'center',
        }}
        style={{ flexGrow: 0, width: '100%' }}>
        {items.map((item) => (
          <RestaurantCard key={item.id} item={item} onPress={onPress} />
        ))}
      </ScrollView>
    </View>
  );
}

export function StoreRow({ item, onPress }: { item: ApiStore; onPress: (id: string) => void }) {
  const visual = getStoreVisual(item);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(item.id)}
      className="mx-5 mb-3 flex-row-reverse items-center gap-3 rounded-2xl border-b border-[#F1E5D9] bg-white py-2 active:opacity-80">
      {/* Store Icon */}
      <View
        className="size-[54px] items-center justify-center rounded-xl"
        style={{ backgroundColor: visual.backgroundColor }}>
        <Text className="text-2xl">{visual.emoji}</Text>
      </View>

      {/* Store Details */}
      <View className="flex-1">
        <Text className="text-right text-[15px] font-bold text-[#292D32]">{item.name}</Text>

        <Text className="mt-1 text-right text-xs text-[#898078]" numberOfLines={1}>
          {getStoreDistance(item)}
        </Text>

        <Text className="mt-2 text-right text-xs font-semibold text-[#D97745]">
          {getDeliveryInfo(item)}
        </Text>
      </View>

      {/* Availability */}
      <View
        className="rounded-full px-3 py-1"
        style={{
          backgroundColor: item.isOpen ? '#E8F3EB' : '#FCECEC',
        }}>
        <Text
          className="text-xs font-bold"
          style={{
            fontFamily: 'Cairo',
            color: item.isOpen ? '#34734A' : '#B84242',
          }}>
          {item.isOpen ? 'مفتوح' : 'مغلق'}
        </Text>
      </View>
    </Pressable>
  );
}
