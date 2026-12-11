import { ServicesPage } from '@/features/services/ui/services-page';
import { useAuthStore } from '@/shared/hooks/auth-store';
import { Redirect } from 'expo-router';

export default function ServicesTab() {
  const status = useAuthStore((state) => state.status);
  return status === 'authenticated' ? <ServicesPage /> : <Redirect href="/" />;
}
