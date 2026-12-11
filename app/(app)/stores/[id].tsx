// app/(app)/stores/[id].tsx
// Opened from a store row: router.push('/(app)/stores/<id>?type=supermarkets')
import { useLocalSearchParams } from 'expo-router';

import { StoreOrderPage } from '@/features/store-order/ui/store-order-page';

export default function StoreOrderRoute() {
  const { id, type, initialItems } = useLocalSearchParams<{
    id: string;
    type?: string;
    initialItems?: string;
  }>();
  return <StoreOrderPage id={id} type={type} initialItems={initialItems} />;
}
