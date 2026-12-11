// app/(app)/orders/chat.tsx
// Opened from the tracking screen: router.push('/(app)/orders/chat?orderId=<id>')
import { useLocalSearchParams } from 'expo-router';

import { ChatPage } from '@/features/chat/ui/chat-page';

export default function ChatRoute() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  return <ChatPage orderId={orderId} />;
}
