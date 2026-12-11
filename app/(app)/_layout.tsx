import { Stack } from 'expo-router';

import { BRAND } from '@/shared/config/theme';
import { useEffect } from 'react';
import { useAuthStore } from '@/shared/hooks/auth-store';

export default function AppLayout() {
  const signuot = useAuthStore((state) => state.signOut);
  useEffect(() => {
    signuot();
  }, []);
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BRAND.background },
      }}
    />
  );
}
