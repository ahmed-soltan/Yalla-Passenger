// features/chat/ui/chat-page.tsx
import { useMemo } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { useChat } from '@/features/chat/services/use-chat';
import {
  Bubble,
  ChatHeader,
  Composer,
  ConnectionBanner,
  QuickReplies,
  TypingBubble,
} from '@/features/chat/ui/chat-components';

export function ChatPage({ orderId }: { orderId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { history, connection, typing, send, retry, notifyTyping } = useChat(orderId);

  const goBack = () => router.back();
  const screen = <Stack.Screen options={{ headerShown: false }} />;

  // Newest first, because the list is inverted (it sticks to the bottom like a chat should).
  const items = useMemo(() => [...(history.data?.items ?? [])].reverse(), [history.data?.items]);

  if (history.isPending) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: BRAND.background }}>
        {screen}
        <ActivityIndicator color={BRAND.primary} />
      </View>
    );
  }
  if (history.isError || !history.data) {
    return (
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 16 }}>
        {screen}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل المحادثة"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => history.refetch()}
        />
      </View>
    );
  }

  const { captain, chatOpen } = history.data;
  const subtitle = typing ? 'بيكتب...' : captain.vehicle;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : "padding"}
      style={{ backgroundColor: BRAND.background }}>
      {screen}
      <ChatHeader
        name={captain.name}
        subtitle={subtitle}
        phone={captain.phone}
        top={insets.top + 8}
        onBack={goBack}
      />
      <ConnectionBanner state={connection} />

      {items.length === 0 ? (
        <View className="flex-1 items-center justify-center px-10">
          <View
            className="h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: BRAND.primarySoft }}>
            <Ionicons name="chatbubbles-outline" size={28} color={BRAND.primary} />
          </View>
          <ThemedText className="mt-4 text-center text-lg font-bold">ابدأ المحادثة</ThemedText>
          <ThemedText color={BRAND.muted} className="mt-1 text-center text-sm">
            ابعت رسالة للكابتن، أو اختار رد سريع من تحت.
          </ThemedText>
        </View>
      ) : (
        <FlatList
          inverted
          data={items}
          keyExtractor={(m) => m.clientId ?? m.id}
          renderItem={({ item }) => <Bubble message={item} onRetry={retry} />}
          ListHeaderComponent={typing ? <TypingBubble /> : null}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingVertical: 12 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {chatOpen ? (
        <View className="items-end">
          <QuickReplies onPick={send} />
          <Composer onSend={send} onTyping={notifyTyping} bottom={insets.bottom + 12} />
        </View>
      ) : (
        <View
          className="items-center px-5 py-4"
          style={{
            borderTopWidth: 1,
            borderTopColor: BRAND.line,
            paddingBottom: insets.bottom + 12,
          }}>
          <ThemedText color={BRAND.muted} className="text-center text-sm">
            المحادثة انتهت لأن الطلب خلص.
          </ThemedText>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
