// features/notifications/ui/notifications-components.tsx
import { ActivityIndicator, Modal, Pressable, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { IconName } from '@/features/home/constants/home-data';
import { AppNotification, NotificationSettings, PushType } from '@/entities/notifications/model/notification-types';
import { BRAND } from '@/shared/config/theme';
import { PushPermission } from '../services/push-service';


const num = new Intl.NumberFormat('ar-EG');
const dateFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' });

const icons: Record<PushType, { name: IconName; color: string }> = {
  CAPTAIN_ASSIGNED: { name: 'car', color: BRAND.primary },
  CAPTAIN_ARRIVED: { name: 'location', color: BRAND.primary },
  TRIP_STARTED: { name: 'navigate', color: BRAND.primary },
  CAPTAIN_AT_DESTINATION: { name: 'home', color: BRAND.primary },
  ORDER_COMPLETED: { name: 'checkmark-circle', color: BRAND.success },
  ORDER_CANCELLED: { name: 'close-circle', color: '#B8432A' },
  NO_CAPTAIN: { name: 'people', color: BRAND.muted },
  CHAT_MESSAGE: { name: 'chatbubble', color: BRAND.teal },
  HELP_UPDATE: { name: 'help-buoy', color: BRAND.teal },
  PROMO: { name: 'pricetag', color: BRAND.primary },
  SYSTEM: { name: 'notifications', color: BRAND.muted },
};

// "دلوقتي", "من ٥ دقايق", "من ٣ ساعات", or the date.
export function timeAgo(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (min < 1) return 'دلوقتي';
  if (min < 60) return `من ${num.format(min)} ${min <= 10 ? 'دقايق' : 'دقيقة'}`;
  const h = Math.floor(min / 60);
  if (h < 24) return `من ${num.format(h)} ${h <= 10 ? 'ساعات' : 'ساعة'}`;
  return dateFmt.format(new Date(iso));
}

// ---------- Grouping by day ----------

export type DaySection = { title: string; data: AppNotification[] };

export function groupByDay(items: AppNotification[]): DaySection[] {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const day = 86_400_000;
  const buckets: Record<string, AppNotification[]> = { النهارده: [], امبارح: [], 'قبل كده': [] };
  for (const n of items) {
    const t = new Date(n.createdAt).getTime();
    buckets[
      t >= startOfToday.getTime()
        ? 'النهارده'
        : t >= startOfToday.getTime() - day
          ? 'امبارح'
          : 'قبل كده'
    ].push(n);
  }
  return Object.entries(buckets)
    .filter(([, d]) => d.length)
    .map(([title, data]) => ({ title, data }));
}

export function DayHeader({ title }: { title: string }) {
  return (
    <ThemedText color={BRAND.muted} className="mx-5 mb-1 mt-5 text-right text-[13px] font-bold">
      {title}
    </ThemedText>
  );
}

// ---------- One notification ----------

export function NotificationRow({
  item,
  onPress,
}: {
  item: AppNotification;
  onPress: (n: AppNotification) => void;
}) {
  const icon = icons[item.type] ?? icons.SYSTEM;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.isRead ? '' : 'غير مقروء، '}${item.title}، ${item.body}`}
      onPress={() => onPress(item)}
      className="flex-row-reverse items-start gap-3 px-5 py-4 active:opacity-70"
      style={{
        backgroundColor: item.isRead ? 'transparent' : BRAND.primarySoft,
        borderBottomWidth: 1,
        borderBottomColor: BRAND.line,
      }}>
      <View
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: BRAND.line }}>
        <Ionicons name={icon.name} size={20} color={icon.color} />
      </View>
      <View className="flex-1">
        <View className="flex-row-reverse items-center justify-between gap-2">
          <ThemedText
            className={`flex-1 text-right text-[15px] ${item.isRead ? 'font-semibold' : 'font-bold'}`}
            numberOfLines={1}>
            {item.title}
          </ThemedText>
          <ThemedText color={BRAND.muted} className="text-[11px]">
            {timeAgo(item.createdAt)}
          </ThemedText>
        </View>
        <ThemedText
          color={BRAND.muted}
          className="mt-[2px] text-right text-[13px] leading-5"
          numberOfLines={2}>
          {item.body}
        </ThemedText>
      </View>
      {!item.isRead ? (
        <View className="mt-2 h-2 w-2 rounded-full" style={{ backgroundColor: BRAND.primary }} />
      ) : null}
    </Pressable>
  );
}

// ---------- Permission banner ----------

export function PermissionBanner({
  state,
  onEnable,
  onOpenSettings,
}: {
  state: PushPermission | null;
  onEnable: () => void;
  onOpenSettings: () => void;
}) {
  if (!state || state === 'granted') return null;
  const denied = state === 'denied';
  return (
    <View
      className="mx-5 mt-4 flex-row-reverse items-center gap-3 rounded-xl px-4 py-3"
      style={{ backgroundColor: BRAND.surface }}>
      <Ionicons name="notifications-off-outline" size={22} color={BRAND.muted} />
      <View className="flex-1">
        <ThemedText className="text-right text-[14px] font-bold">
          {denied ? 'الإشعارات مقفولة' : 'فعّل الإشعارات'}
        </ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {denied
            ? 'افتح إعدادات التليفون وشغّلها عشان توصلك تحديثات طلبك.'
            : 'عشان تعرف أول ما الكابتن يوصل أو يبعتلك رسالة.'}
        </ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={denied ? onOpenSettings : onEnable}
        className="rounded-lg px-3 py-2 active:opacity-70"
        style={{ backgroundColor: BRAND.primary }}>
        <ThemedText color={BRAND.onPrimary} className="text-[13px] font-bold">
          {denied ? 'الإعدادات' : 'تفعيل'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

// ---------- Settings sheet ----------

function SettingRow({
  label,
  hint,
  value,
  locked,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  locked?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View
      className="flex-row-reverse items-center gap-3 py-4"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{label}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {hint}
        </ThemedText>
      </View>
      <Switch
        value={value}
        disabled={locked}
        onValueChange={onChange}
        trackColor={{ false: '#D4CFC2', true: BRAND.primary }}
        thumbColor="#FFFFFF"
        accessibilityLabel={label}
      />
    </View>
  );
}

export function SettingsSheet({
  visible,
  onClose,
  settings,
  loading,
  onChange,
  permission,
  onOpenSettings,
}: {
  visible: boolean;
  onClose: () => void;
  settings: NotificationSettings | undefined;
  loading: boolean;
  onChange: (s: NotificationSettings) => void;
  permission: PushPermission | null;
  onOpenSettings: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 8 }}>
        <View className="mx-5 flex-row-reverse items-center justify-between">
          <ThemedText className="text-xl font-bold">إعدادات الإشعارات</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إغلاق"
            onPress={onClose}
            hitSlop={10}>
            <Ionicons name="close" size={26} color={BRAND.text} />
          </Pressable>
        </View>

        <View className="mx-5 mt-4">
          {loading || !settings ? (
            <ActivityIndicator color={BRAND.primary} style={{ marginTop: 24 }} />
          ) : (
            <>
              <SettingRow
                label="تحديثات الطلبات"
                hint="الكابتن وصل، تم التوصيل، وأي تغيير في طلبك. دي مهمة ومش بتتقفل."
                value
                locked
                onChange={() => {}}
              />
              <SettingRow
                label="رسائل الكابتن"
                hint="لما الكابتن يبعتلك رسالة."
                value={settings.chat}
                onChange={(v) => onChange({ ...settings, chat: v })}
              />
              <SettingRow
                label="العروض والخصومات"
                hint="عروض يلا بس، ومش كتير."
                value={settings.promos}
                onChange={(v) => onChange({ ...settings, promos: v })}
              />
            </>
          )}

          {permission && permission !== 'granted' ? (
            <Pressable
              accessibilityRole="button"
              onPress={onOpenSettings}
              className="mt-6 h-12 items-center justify-center rounded-xl active:opacity-80"
              style={{ borderWidth: 1, borderColor: BRAND.line }}>
              <ThemedText className="text-[15px] font-bold">افتح إعدادات التليفون</ThemedText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
