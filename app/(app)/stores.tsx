import { StoresPage } from '@/features/stores/ui/stores-page';
import { useAuthStore } from '@/shared/hooks/auth-store';
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function StoresTab() {
  const status = useAuthStore((state) => state.status);
  const type = useLocalSearchParams<{ type: string }>();
  return status === 'authenticated' ? <StoresPage type={type.type} /> : <Redirect href="/" />;
}
