import { Redirect } from 'expo-router';

import { useAuthStore } from '@/shared/hooks/auth-store';


export default function IndexRoute() {
  const status = useAuthStore((state) => state.status);

  if (status === 'checking') {
    return null;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
