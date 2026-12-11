// features/account/ui/account-page.tsx
import { Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore } from '@/shared/hooks/auth-store';
import { unregisterPushToken } from '@/features/notifications/services/push-service';
import { useDeleteAccountFlow } from '@/features/account/services/use-delete-account';
import {
  SectionTitle,
  SettingsGroup,
  SettingsRow,
  ThemedText,
} from '@/features/account/ui/account-components';
import { useCurrentUser } from '@/shared/services/use-current-user';
import { BRAND } from '@/shared/config/theme';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;

export function AccountPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const signOut = useAuthStore((state) => state.signOut);
  const { data: user, isPending, isError, refetch } = useCurrentUser();
  const { confirmDelete } = useDeleteAccountFlow();
  const { show } = useAppAlert();

  const name = user?.fullName?.trim() || 'مستخدم يلا';
  const version = Constants.expoConfig?.version ?? '1.0.0';

  // TODO: point these at the real screens as you build them.
  const noop = () => {};
  const open = (path: string) => () => router.push(route(path));

  const confirmLogout = () =>
    show('تسجيل الخروج', 'هتحتاج تسجل دخولك تاني بعد كده.', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: async () => {
          await unregisterPushToken().catch(() => {}); // stop pushes to this phone
          await signOut();
          router.replace(route('/'));
        },
      },
    ]);

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: BRAND.background }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 100 }}>
      {/* Identity */}
      <View className="mx-5 flex-row-reverse items-center gap-4">
        <View
          className="h-[68px] w-[68px] items-center justify-center rounded-full"
          style={{ backgroundColor: BRAND.primary }}>
          {isPending ? null : user?.avatarUrl ? (
            <Image
              source={{ uri: user.avatarUrl }}
              contentFit="cover"
              style={{ width: 68, height: 68, borderRadius: 34 }}
            />
          ) : (
            <ThemedText color={BRAND.onPrimary} className="text-3xl font-bold">
              {name.charAt(0)}
            </ThemedText>
          )}
        </View>
        <View className="flex-1">
          {isPending ? (
            <>
              <View className="h-6 w-40 rounded-full" style={{ backgroundColor: BRAND.line }} />
              <View
                className="mt-2 h-4 w-28 rounded-full"
                style={{ backgroundColor: BRAND.line }}
              />
            </>
          ) : (
            <>
              <ThemedText className="text-right text-2xl font-bold">{name}</ThemedText>
              {user?.phoneNumber ? (
                <ThemedText
                  color={BRAND.muted}
                  className="text-right text-sm"
                  style={{ writingDirection: 'ltr', textAlign: 'right' }}>
                  {user.phoneNumber}
                </ThemedText>
              ) : null}
            </>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="تعديل البيانات"
          onPress={open('/(app)/profile')}
          className="rounded-full px-4 py-2 active:opacity-70"
          style={{ backgroundColor: BRAND.primarySoft }}>
          <ThemedText color={BRAND.primary} className="text-sm font-bold">
            تعديل
          </ThemedText>
        </Pressable>
      </View>

      {isError ? (
        <View
          className="mx-5 mt-5 flex-row-reverse items-center justify-between rounded-2xl px-4 py-3"
          style={{ backgroundColor: 'rgba(184,67,42,0.08)' }}>
          <ThemedText color="#B8432A" className="flex-1 text-right text-sm">
            تعذر تحميل بياناتك.
          </ThemedText>
          <Pressable accessibilityRole="button" onPress={() => refetch()}>
            <ThemedText color={BRAND.primary} className="text-sm font-bold">
              إعادة المحاولة
            </ThemedText>
          </Pressable>
        </View>
      ) : null}

      {/* Payment */}
      <SectionTitle>الدفع</SectionTitle>
      <SettingsGroup>
        <SettingsRow
          icon="cash-outline"
          label="كاش"
          hint="ادفع للكابتن في الآخر"
          tag="الأساسي"
          last
          onPress={noop}
        />
      </SettingsGroup>

      {/* Account */}
      <SectionTitle>حسابك</SectionTitle>
      <SettingsGroup>
        <SettingsRow
          icon="location-outline"
          label="الأماكن المحفوظة"
          hint="البيت والشغل وأماكنك المفضلة"
          onPress={open('/(app)/saved-places')}
        />
        <SettingsRow
          icon="shield-checkmark-outline"
          label="جهات اتصال موثوقة"
          hint="شارك رحلتك مع حد تثق فيه"
          onPress={open('/(app)/trusted-contacts')}
        />
        <SettingsRow icon="settings-outline" label="الإعدادات" onPress={open('/(app)/settings')} />
        <SettingsRow
          icon="notifications-outline"
          label="الإشعارات"
          last
          onPress={open('/(app)/(tabs)/notifications')}
        />
      </SettingsGroup>

      {/* Support and legal */}
      <SectionTitle>الدعم والمعلومات</SectionTitle>
      <SettingsGroup>
        <SettingsRow
          icon="help-circle-outline"
          label="المساعدة والدعم"
          onPress={open('/(app)/support')}
        />
        <SettingsRow
          icon="document-text-outline"
          label="الشروط والأحكام"
          onPress={open('/(app)/(tabs)/terms')}
        />
        <SettingsRow
          icon="lock-closed-outline"
          label="سياسة الخصوصية"
          last
          onPress={open('/(app)/(tabs)/privacy')}
        />
      </SettingsGroup>

      {/* Session */}
      <View className="mt-6" />
      <SettingsGroup>
        <SettingsRow
          icon="log-out-outline"
          label="تسجيل الخروج"
          destructive
          onPress={confirmLogout}
        />
        {/* App Store rules require an in-app way to delete the account. */}
        <SettingsRow
          icon="trash-outline"
          label="حذف الحساب"
          destructive
          last
          onPress={confirmDelete}
        />
      </SettingsGroup>

      <ThemedText color={BRAND.muted} className="mt-6 text-center text-xs">
        يلا، الإصدار {version}
      </ThemedText>
    </ScrollView>
  );
}
