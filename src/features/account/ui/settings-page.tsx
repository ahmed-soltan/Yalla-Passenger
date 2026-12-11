// features/account/ui/settings-page.tsx
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Location from 'expo-location';

import { useDeleteAccountFlow } from '@/features/account/services/use-delete-account';
import {
  SectionTitle,
  SettingsGroup,
  SettingsRow,
  TopBar,
} from '@/features/account/ui/account-components';
import { useCurrentUser } from '@/shared/services/use-current-user';
import { BRAND } from '@/shared/config/theme';

const route = (path: string) => path as never;

export function SettingsPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const { confirmDelete, deleting } = useDeleteAccountFlow();
  const open = (path: string) => () => router.push(route(path));

  // Show whether location is allowed, and refresh it when the person comes back from the phone's settings.
  const [location, setLocation] = useState<string>('...');
  const refreshLocation = useCallback(async () => {
    const p = await Location.getForegroundPermissionsAsync();
    setLocation(p.granted ? 'مسموح' : p.status === 'undetermined' ? 'لسه ماتحددش' : 'مقفول');
  }, []);
  useEffect(() => {
    // eslint-disable-next-line
    refreshLocation();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refreshLocation());
    return () => sub.remove();
  }, [refreshLocation]);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/account'));
  // const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <TopBar title="الإعدادات" onBack={goBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}>
        <SectionTitle>الحساب</SectionTitle>
        <SettingsGroup>
          <SettingsRow
            icon="person-outline"
            label="بياناتك الشخصية"
            hint={user.data?.fullName ?? undefined}
            onPress={open('/(app)/profile')}
          />
          <SettingsRow
            icon="call-outline"
            label="رقم الموبايل"
            hint="عشان تغيّره كلّم الدعم"
            value={user.data?.phoneNumber ?? undefined}
            last
            onPress={open('/(app)/support')}
          />
        </SettingsGroup>

        <SectionTitle>التفضيلات</SectionTitle>
        <SettingsGroup>
          <SettingsRow
            icon="notifications-outline"
            label="الإشعارات"
            onPress={open('/(app)/(tabs)/notifications')}
          />
          <SettingsRow
            icon="location-outline"
            label="الموقع"
            hint="بنستخدمه لتحديد مكانك وأقرب المحلات"
            value={location}
            onPress={() => Linking.openSettings()}
          />
        </SettingsGroup>

        <SectionTitle>الأمان والخصوصية</SectionTitle>
        <SettingsGroup>
          <SettingsRow
            icon="location-outline"
            label="الأماكن المحفوظة"
            onPress={open('/(app)/saved-places')}
          />
          <SettingsRow
            icon="shield-checkmark-outline"
            label="جهات اتصال موثوقة"
            last
            onPress={open('/(app)/trusted-contacts')}
          />
        </SettingsGroup>

        <SectionTitle>عن يلا</SectionTitle>
        <SettingsGroup>
          <SettingsRow
            icon="document-text-outline"
            label="الشروط والأحكام"
            onPress={open('/(app)/(tabs)/terms')}
          />
          <SettingsRow
            icon="lock-closed-outline"
            label="سياسة الخصوصية"
            onPress={open('/(app)/(tabs)/privacy')}
          />
          {/* <SettingsRow
            icon="information-circle-outline"
            label="إصدار التطبيق"
            value={version}
            last
            onPress={() => {}}
          /> */}
        </SettingsGroup>

        <View className="mt-6" />
        <SettingsGroup>
          <SettingsRow
            icon="trash-outline"
            label={deleting ? 'جاري مسح الحساب...' : 'حذف الحساب'}
            destructive
            last
            onPress={confirmDelete}
          />
        </SettingsGroup>
      </ScrollView>
    </View>
  );
}
