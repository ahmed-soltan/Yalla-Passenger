// shared/ui/tab-placeholder.tsx
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/ui/text';
import { BRAND } from '@/shared/config/theme';

export function TabPlaceholder({ title, message }: { title: string; message: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 px-5"
      style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
      <Text className="text-right text-3xl font-bold" style={{ color: BRAND.text }}>
        {title}
      </Text>
      <Text className="mt-2 text-right text-base" style={{ color: BRAND.muted }}>
        {message}
      </Text>
    </View>
  );
}
