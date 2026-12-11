// app/(app)/help.tsx
// Opened from the order details screen: router.push('/(app)/help?orderId=<id>')
import { useLocalSearchParams } from 'expo-router';

import { HelpPage } from '@/features/help/ui/help-page';

export default function HelpRoute() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  return <HelpPage orderId={orderId} />;
}
