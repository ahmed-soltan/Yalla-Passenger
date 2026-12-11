import { Redirect } from 'expo-router';

import { HomePage } from '@/features/home/ui/home-page';
import { useAuthStore } from '@/shared/hooks/auth-store';

export default function HomeRoute() {
  const status = useAuthStore((state) => state.status);
  return status === 'authenticated' ? <HomePage /> : <Redirect href="/" />;
}
