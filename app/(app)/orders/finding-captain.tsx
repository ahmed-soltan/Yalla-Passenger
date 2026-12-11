// app/(app)/orders/finding-captain.tsx
// Opened after an order is created: router.replace('/(app)/orders/finding-captain?orderId=<id>')
import { useLocalSearchParams } from 'expo-router';

import { FindingCaptainPage } from '@/features/finding-captain/ui/finding-captain-page';

export default function FindingCaptainRoute() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  return <FindingCaptainPage orderId={orderId} />;
}
