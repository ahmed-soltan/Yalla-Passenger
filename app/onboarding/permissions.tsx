import { Redirect } from 'expo-router';

import { PermissionsPage } from '@/features/onboarding/ui/permissions-page';
import { useAuthStore } from '@/shared/hooks/auth-store';

export default function PermissionsRoute() {
  const status = useAuthStore((state) => state.status);
  return status === 'authenticated' ? <PermissionsPage /> : <Redirect href="/" />;
}
