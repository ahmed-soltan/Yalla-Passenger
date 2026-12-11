import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/shared/ui/text';

export function AuthLayout({
  children,
  back = true,
}: {
  children: React.ReactNode;
  back?: boolean;
}) {
  const router = useRouter();

  return (
    <SafeAreaView className="bg-white flex-1">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow p-4"
          keyboardShouldPersistTaps="handled">
          <View className="items-end">
            {back && (
              <Pressable accessibilityLabel="رجوع" onPress={() => router.back()} hitSlop={12}>
                <ArrowRight color="#1F2933" size={24} />
              </Pressable>
            )}
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View className="mb-7 mt-5 items-end">
      <Text variant="h2" className="w-full text-right font-bold leading-relaxed">
        {title}
      </Text>
      <Text variant="muted" className="w-full text-right text-md leading-9">
        {subtitle}
      </Text>
    </View>
  );
}

export function AuthError({ message }: { message?: string }) {
  return message ? (
    <Text className="text-destructive mb-2 w-full text-right text-sm">{message}</Text>
  ) : null;
}
