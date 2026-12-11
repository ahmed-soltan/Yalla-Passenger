import { Tabs } from 'expo-router';

import { BRAND } from '@/shared/config/theme';
import { FloatingTabBar } from '@/shared/ui/floating-tab-bar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: BRAND.background },
      }}>
      {/* The first tab appears on the right when the app runs in RTL. */}
      <Tabs.Screen name="home" options={{ title: 'الرئيسية' }} />
      <Tabs.Screen name="services" options={{ title: 'الخدمات' }} />
      <Tabs.Screen name="orders" options={{ title: 'طلباتي' }} />
      <Tabs.Screen name="account" options={{ title: 'حسابي' }} />
    </Tabs>
  );
}
