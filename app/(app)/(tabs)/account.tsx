import { AccountPage } from '@/features/account/ui/account-page';
import { useAuthStore } from '@/shared/hooks/auth-store';
import { Redirect } from 'expo-router';

export default function AccountTab() {
  const status = useAuthStore((state) => state.status);
  return status === 'authenticated' ? <AccountPage /> : <Redirect href="/" />;
}
