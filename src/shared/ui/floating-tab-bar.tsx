import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/ui/text';
import { type IconName } from '@/features/home/constants/home-data';
import { BRAND } from '@/shared/config/theme';

type FloatingTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const ICONS: Record<string, [IconName, IconName]> = {
  home: ['home-outline', 'home'],
  services: ['grid-outline', 'grid'],
  orders: ['receipt-outline', 'receipt'],
  account: ['person-outline', 'person'],
};

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(insets.bottom, 18) }}>
      <View
        className="h-16 flex-row-reverse items-center rounded-[26px] px-2"
        style={{
          backgroundColor: BRAND.surfaceRaised,
          borderWidth: 1,
          borderColor: BRAND.line,
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 10 },
          elevation: 10,
        }}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];

          if (!(route.name in ICONS)) return null;
          const focused = state.index === index;
          const label = options.title ?? route.name;
          const [off, on] = ICONS[route.name] ?? ['ellipse-outline', 'ellipse'];
          const color = focused ? BRAND.primary : BRAND.muted;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              className="h-12 flex-1 items-center justify-center rounded-[20px] active:opacity-70"
              style={{ backgroundColor: focused ? BRAND.primarySoft : 'transparent' }}>
              <Ionicons name={focused ? on : off} size={22} color={color} />
              <Text
                className={focused ? 'text-[11px] font-bold' : 'text-[11px] font-semibold'}
                style={{ color, fontFamily: 'Cairo' }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
