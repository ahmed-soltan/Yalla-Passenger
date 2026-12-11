// app/(app)/orders/tracking.tsx
// Opened when a captain accepts: router.replace('/(app)/orders/tracking?orderId=<id>')
import { useLocalSearchParams } from 'expo-router';

import { TrackingPage } from '@/features/tracking/ui/tracking-page';

export default function TrackingRoute() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  return <TrackingPage orderId={orderId} />;
}
