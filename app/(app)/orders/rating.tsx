// app/(app)/orders/rating.tsx
// Opened from the tracking screen: router.push('/(app)/orders/rating?orderId=<id>')
import { useLocalSearchParams } from 'expo-router';

import { RatingPage } from '@/features/rating/ui/rating-page';

export default function RatingRoute() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  return <RatingPage orderId={orderId} />;
}
