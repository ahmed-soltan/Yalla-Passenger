// features/chat/ui/chat-components.tsx
import { useState } from 'react';
import { Linking, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import {
  quickReplies,
  type ChatMessage,
  type ConnectionState,
} from '@/entities/chat/model/chat-types';

const time = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit' });

// ---------- Header ----------

export function ChatHeader({
  name,
  subtitle,
  phone,
  top,
  onBack,
}: {
  name: string;
  subtitle: string;
  phone: string | null;
  top: number;
  onBack: () => void;
}) {
  return (
    <View
      className="flex-row-reverse items-center gap-3 px-4 pb-3"
      style={{
        paddingTop: top,
        borderBottomWidth: 1,
        borderBottomColor: BRAND.line,
        backgroundColor: BRAND.background,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        onPress={onBack}
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ borderWidth: 1, borderColor: BRAND.line }}>
        <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
      </Pressable>
      <View
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <ThemedText color={BRAND.primary} className="text-base font-bold">
          {name.charAt(0)}
        </ThemedText>
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-base font-bold" numberOfLines={1}>
          {name}
        </ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs" numberOfLines={1}>
          {subtitle}
        </ThemedText>
      </View>
      {phone ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="اتصال بالكابتن"
          onPress={() => Linking.openURL(`tel:${phone}`)}
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="call" size={18} color={BRAND.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ConnectionBanner({ state }: { state: ConnectionState }) {
  if (state === 'connected') return null;
  return (
    <View
      className="px-4 py-2"
      style={{ backgroundColor: state === 'offline' ? 'rgba(184,67,42,0.1)' : BRAND.surface }}>
      <ThemedText
        color={state === 'offline' ? '#B8432A' : BRAND.muted}
        className="text-center text-xs font-bold">
        {state === 'offline' ? 'مفيش اتصال، بنحاول نتصل تاني...' : 'بنتصل...'}
      </ThemedText>
    </View>
  );
}

// ---------- Message bubble ----------

function Ticks({ message }: { message: ChatMessage }) {
  switch (message.status) {
    case 'sending':
      return <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.8)" />;
    case 'sent':
      return <Ionicons name="checkmark" size={13} color="rgba(255,255,255,0.8)" />;
    case 'read':
      return <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />;
    default:
      return <Ionicons name="alert-circle" size={13} color="#FFFFFF" />;
  }
}

export function Bubble({
  message,
  onRetry,
}: {
  message: ChatMessage;
  onRetry: (clientId: string) => void;
}) {
  const mine = message.fromMe === true;
  const failed = message.status === 'failed';
  return (
    <View className="mb-2 px-4" style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
      <Pressable
        accessibilityRole={failed ? 'button' : 'text'}
        accessibilityHint={failed ? 'اضغط لإعادة الإرسال' : undefined}
        disabled={!failed}
        onPress={() => message.clientId && onRetry(message.clientId)}
        style={{
          maxWidth: '80%',
          backgroundColor: mine ? (failed ? '#B8432A' : BRAND.primary) : BRAND.surface,
          borderRadius: 18,
          borderBottomLeftRadius: mine ? 18 : 6,
          borderBottomRightRadius: mine ? 6 : 18,
          paddingHorizontal: 14,
          paddingVertical: 9,
        }}>
        <ThemedText
          color={mine ? BRAND.onPrimary : BRAND.text}
          className="text-right text-[15px] leading-6">
          {message.text}
        </ThemedText>
        <View
          className="mt-1 flex-row-reverse items-center gap-1"
          style={{ alignSelf: 'flex-start' }}>
          <ThemedText color={mine ? 'rgba(255,255,255,0.8)' : BRAND.muted} className="text-[10px]">
            {failed ? 'ماتبعتش، اضغط للإعادة' : time.format(new Date(message.createdAt))}
          </ThemedText>
          {mine ? <Ticks message={message} /> : null}
        </View>
      </Pressable>
    </View>
  );
}

export function TypingBubble() {
  return (
    <View className="mb-2 px-4" style={{ alignItems: 'flex-start' }}>
      <View
        className="rounded-[18px] px-4 py-2"
        style={{
          backgroundColor: BRAND.surface,
          borderBottomRightRadius: 18,
          borderBottomLeftRadius: 6,
        }}>
        <ThemedText color={BRAND.muted} className="text-xs font-bold">
          الكابتن بيكتب...
        </ThemedText>
      </View>
    </View>
  );
}

// ---------- Composer ----------

export function QuickReplies({ onPick }: { onPick: (t: string) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }}>
      {quickReplies.map((t) => (
        <Pressable
          key={t}
          accessibilityRole="button"
          onPress={() => onPick(t)}
          className="h-12 rounded-full px-4 py-2 active:opacity-70"
          style={{ borderWidth: 1, borderColor: BRAND.line, backgroundColor: '#FFFFFF' }}>
          <ThemedText className="text-[13px] font-bold">{t}</ThemedText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function Composer({
  onSend,
  onTyping,
  bottom,
}: {
  onSend: (t: string) => void;
  onTyping: () => void;
  bottom: number;
}) {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0;
  const submit = () => {
    if (!canSend) return;
    onSend(text);
    setText('');
  };
  return (
    <View
      className="flex-row-reverse items-end gap-2 px-4 pt-2"
      style={{
        paddingBottom: bottom,
        borderTopWidth: 1,
        borderTopColor: BRAND.line,
        backgroundColor: BRAND.background,
      }}>
      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(t);
          onTyping();
        }}
        placeholder="اكتب رسالة..."
        placeholderTextColor={BRAND.muted}
        multiline
        maxLength={500}
        textAlign="right"
        accessibilityLabel="رسالة"
        style={{
          flex: 1,
          minHeight: 44,
          maxHeight: 120,
          borderRadius: 22,
          backgroundColor: BRAND.surface,
          paddingHorizontal: 16,
          paddingTop: 11,
          paddingBottom: 11,
          color: BRAND.text,
          textAlign: 'right',
          fontSize: 12,
          fontFamily: 'Cairo',
        }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="إرسال"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={submit}
        className="h-11 w-11 items-center justify-center rounded-full active:opacity-80"
        style={{ backgroundColor: canSend ? BRAND.primary : BRAND.line }}>
        <Ionicons
          name="send"
          size={18}
          color={canSend ? BRAND.onPrimary : BRAND.muted}
          style={{ transform: [{ scaleX: -1 }] }}
        />
      </Pressable>
    </View>
  );
}
