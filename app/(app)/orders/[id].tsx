// app/(app)/orders/[id].tsx
// Opened from a row in the Orders tab: router.push('/(app)/orders/<id>')
// Static routes in this folder (tracking, chat, rating, finding-captain) win over [id].
import { useLocalSearchParams } from 'expo-router';

import { OrderDetailsPage } from '@/features/order-details/ui/order-details-page';

export default function OrderDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetailsPage id={id} />;
}
