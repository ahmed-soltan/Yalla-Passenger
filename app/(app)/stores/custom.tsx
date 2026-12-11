import { useLocalSearchParams } from 'expo-router';

import { CustomStoreOrderPage } from '@/features/store-order/ui/custom-store-order-page';

export default function CustomStoreRoute() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  return <CustomStoreOrderPage rawType={type} />;
}
