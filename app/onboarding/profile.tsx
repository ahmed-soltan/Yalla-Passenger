import { Redirect } from 'expo-router';

import { ProfilePage } from '@/features/onboarding/ui/profile-page';
import { useAuthStore } from '@/shared/hooks/auth-store';

export default function ProfileRoute() {
  const status = useAuthStore((state) => state.status);
  
  return status === 'authenticated' ? <ProfilePage /> : <Redirect href="/" />;
}
