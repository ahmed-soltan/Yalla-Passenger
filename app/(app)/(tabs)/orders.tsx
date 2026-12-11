import { OrdersPage } from '@/features/orders/ui/orders-page';
import { useAuthStore } from '@/shared/hooks/auth-store';
import { Redirect } from 'expo-router';

export default function OrdersTab() {
  const status = useAuthStore((state) => state.status);
  return status === 'authenticated' ? <OrdersPage /> : <Redirect href="/" />;
}
