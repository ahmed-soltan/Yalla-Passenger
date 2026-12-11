// features/notifications/ui/notifications-page.tsx
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, SectionList, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';

import {
  openSystemSettings,
  usePushPermission,
} from '@/features/notifications/services/push-service';
import {
  DayHeader,
  NotificationRow,
  PermissionBanner,
  SettingsSheet,
  groupByDay,
} from '@/features/notifications/ui/notification-components';
import { useNotifications } from '../services/use-notifications';
import { useMarkRead } from '../services/use-mark-read';
import { useMarkAllRead } from '../services/use-mark-all-read';
import { useNotificationSettings } from '../services/use-notification-settings';
import { useUpdateNotificationSettings } from '../services/use-update-notification-settings';
import { AppNotification, routeFor } from '@/entities/notifications/model/notification-types';
import { BRAND } from '@/shared/config/theme';

const route = (path: string) => path as never;

export function NotificationsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const list = useNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const settings = useNotificationSettings();
  const updateSettings = useUpdateNotificationSettings();
  const { permission, enable } = usePushPermission();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const items = useMemo(() => list.data?.pages.flatMap((p) => p.items) ?? [], [list.data]);
  const sections = useMemo(() => groupByDay(items), [items]);
  const unread = list.data?.pages[0]?.unreadCount ?? 0;

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));
  const open = (n: AppNotification) => {
    if (!n.isRead) markRead.mutate(n.id);
    router.push(route(routeFor({ type: n.type, orderId: n.orderId ?? undefined })));
  };

  const header = (
    <View>
      <View
        className="flex-row-reverse items-center gap-3 px-5 pb-2"
        style={{ paddingTop: insets.top + 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={goBack}
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
        </Pressable>
        <ThemedText className="flex-1 text-right text-2xl font-bold">الإشعارات</ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إعدادات الإشعارات"
          onPress={() => setSettingsOpen(true)}
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="settings-outline" size={19} color={BRAND.text} />
        </Pressable>
      </View>

      <PermissionBanner state={permission} onEnable={enable} onOpenSettings={openSystemSettings} />

      {unread > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => markAll.mutate()}
          disabled={markAll.isPending}
          className="mx-5 mt-4 self-end active:opacity-70">
          <ThemedText color={BRAND.primary} className="text-[14px] font-bold">
            تعليم الكل كمقروء ({unread})
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SectionList
        sections={list.isPending ? [] : sections}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NotificationRow item={item} onPress={open} />}
        renderSectionHeader={({ section }) => <DayHeader title={section.title} />}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.4}
        onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
        refreshControl={
          <RefreshControl
            refreshing={list.isRefetching && !list.isFetchingNextPage}
            onRefresh={() => list.refetch()}
            tintColor={BRAND.primary}
          />
        }
        ListFooterComponent={
          list.isFetchingNextPage ? (
            <ActivityIndicator color={BRAND.primary} style={{ marginVertical: 16 }} />
          ) : null
        }
        ListEmptyComponent={
          list.isPending ? (
            <ActivityIndicator color={BRAND.primary} style={{ marginTop: 48 }} />
          ) : list.isError ? (
            <StatePanel
              icon="cloud-offline-outline"
              title="تعذر تحميل الإشعارات"
              message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
              actionLabel="إعادة المحاولة"
              onAction={() => list.refetch()}
            />
          ) : (
            <StatePanel
              icon="notifications-outline"
              title="مفيش إشعارات"
              message="تحديثات طلباتك ورسائل الكباتن هتظهر هنا."
            />
          )
        }
      />

      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings.data}
        loading={settings.isPending}
        onChange={(s) => updateSettings.mutate(s)}
        permission={permission}
        onOpenSettings={openSystemSettings}
      />
    </View>
  );
}
