import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';
import { AuthLayout } from './auth-layout';
import { Image } from 'expo-image';

const route = (path: string) => path as never;

export function WelcomePage() {
  const router = useRouter();
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(24));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <AuthLayout back={false}>
      <Animated.View
        className="flex-1 items-end justify-center"
        style={{ opacity, transform: [{ translateY }] }}>
        <View className="w-full flex-row-reverse items-center relative">
          <Text variant="h3" className="text-right text-3xl font-bold leading-10">
            مشوارك أسهل مع{' '}
          </Text>
          <Image
            source={require('../../../../assets/logo.png')}
            contentFit="contain"
            style={{ width: 76, height: 76 , marginRight: -10, marginTop: 10}}
          />
        </View>
        <Text variant="muted" className="-mt-5 w-full text-right text-base">
          اطلب رحلتك بسهولة ووصل بأمان.
        </Text>

        <View className="my-6 w-full flex-1 items-center justify-center">
          <Image
            source={require('../../../../assets/welcome.png')}
            contentFit="contain"
            style={{ width: 380, height: 380 }}
          />
        </View>

        <Button
          className="mt-3 min-h-14 w-full rounded-2xl"
          size="lg"
          onPress={() => router.push(route('/(auth)/phone?mode=signup'))}>
          <Text className="font-bold text-primary-foreground">ابدأ الآن</Text>
        </Button>
        <Button
          className="mt-3 min-h-14 w-full rounded-2xl"
          size="lg"
          variant="muted"
          onPress={() => router.push(route('/(auth)/phone?mode=login'))}>
          <Text className="font-bold text-black">لديك حساب؟ تسجيل الدخول</Text>
        </Button>
      </Animated.View>
    </AuthLayout>
  );
}
