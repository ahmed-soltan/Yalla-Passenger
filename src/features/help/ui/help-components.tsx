// features/help/ui/help-components.tsx
import { useState } from 'react';
import { Linking, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/features/account/ui/account-components';
import { MIN_DETAILS_LENGTH, type HelpIssue } from '@/features/help/model/help-types';
import { BRAND } from '@/shared/config/theme';
import { IconName } from '@/features/home/constants/home-data';

const date = new Intl.DateTimeFormat('ar-EG', {
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});

// ---------- Which order this is about ----------

export function OrderChip({
  title,
  number,
  createdAt,
  status,
}: {
  title: string;
  number: string;
  createdAt: string;
  status: string;
}) {
  return (
    <View
      className="mx-5 flex-row-reverse items-center justify-between rounded-xl px-4 py-3"
      style={{ backgroundColor: BRAND.surface }}>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{title}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {date.format(new Date(createdAt))}
        </ThemedText>
        <ThemedText
          color={BRAND.muted}
          className="text-right text-xs"
          style={{ writingDirection: 'ltr', textAlign: 'right' }}>
          {number}
        </ThemedText>
      </View>
      <View className="rounded-full px-3 py-[3px]" style={{ backgroundColor: BRAND.line }}>
        <ThemedText className="text-xs font-bold">{status}</ThemedText>
      </View>
    </View>
  );
}

// ---------- Call buttons ----------

export function CallRow({
  icon,
  label,
  phone,
  danger,
}: {
  icon: IconName;
  label: string;
  phone: string;
  danger?: boolean;
}) {
  const color = danger ? '#B8432A' : BRAND.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => Linking.openURL(`tel:${phone}`)}
      className="flex-1 flex-row-reverse items-center justify-center gap-2 rounded-xl py-3 active:opacity-70"
      style={{
        borderWidth: 1,
        borderColor: danger ? 'rgba(184,67,42,0.4)' : BRAND.line,
        backgroundColor: danger ? 'rgba(184,67,42,0.06)' : '#FFFFFF',
      }}>
      <Ionicons name={icon} size={18} color={color} />
      <ThemedText color={color} className="text-[13px] font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}

// ---------- Issue list ----------

export function IssueRow({
  issue,
  onPress,
}: {
  issue: HelpIssue;
  onPress: (i: HelpIssue) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(issue)}
      className="mx-5 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{issue.label}</ThemedText>
        {issue.hint ? (
          <ThemedText color={BRAND.muted} className="text-right text-[13px]">
            {issue.hint}
          </ThemedText>
        ) : null}
      </View>
      <Ionicons name="chevron-back" size={18} color={BRAND.muted} />
    </Pressable>
  );
}

// ---------- Details form ----------

export function DetailsForm({
  issue,
  sending,
  failed,
  onSubmit,
}: {
  issue: HelpIssue;
  sending: boolean;
  failed: boolean;
  onSubmit: (message: string) => void;
}) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const long = text.trim().length >= MIN_DETAILS_LENGTH;
  const ready = (!issue.detailsRequired || long) && !sending;

  return (
    <View className="mx-5 mt-2">
      <ThemedText className="text-right text-xl font-bold">{issue.label}</ThemedText>
      <ThemedText color={BRAND.muted} className="mb-4 mt-1 text-right text-sm">
        {issue.detailsRequired
          ? 'اشرح لنا إيه اللي حصل عشان نقدر نساعدك.'
          : 'تقدر تضيف تفاصيل لو تحب.'}
      </ThemedText>
      <TextInput
        value={text}
        onChangeText={setText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="اكتب هنا..."
        placeholderTextColor={BRAND.muted}
        multiline
        maxLength={500}
        textAlign="right"
        textAlignVertical="top"
        accessibilityLabel="تفاصيل المشكلة"
        style={{
          minHeight: 130,
          borderRadius: 12,
          borderWidth: focused ? 1.5 : 1,
          borderColor: focused ? BRAND.primary : BRAND.line,
          backgroundColor: BRAND.surface,
          padding: 14,
          color: BRAND.text,
          fontSize: 12,
          lineHeight: 24,
          fontFamily: 'Cairo',
        }}
      />
      {issue.detailsRequired && text.length > 0 && !long ? (
        <ThemedText color={BRAND.muted} className="mt-2 text-right text-xs">
          اكتب {MIN_DETAILS_LENGTH} حروف على الأقل.
        </ThemedText>
      ) : null}
      {failed ? (
        <ThemedText color="#B8432A" className="mt-2 text-right text-xs">
          تعذر إرسال المشكلة. حاول مرة أخرى.
        </ThemedText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        onPress={() => onSubmit(text.trim())}
        className="mt-5 h-[52px] items-center justify-center rounded-xl active:opacity-80"
        style={{ backgroundColor: ready ? BRAND.primary : BRAND.line }}>
        <ThemedText color={ready ? BRAND.onPrimary : BRAND.muted} className="text-base font-bold">
          {sending ? 'جاري الإرسال...' : 'إرسال'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

// ---------- Sent ----------

export function SentPanel({ ticketNumber, onDone }: { ticketNumber: string; onDone: () => void }) {
  return (
    <View className="mx-8 mt-16 items-center">
      <View
        className="h-20 w-20 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.successBg }}>
        <Ionicons name="checkmark" size={42} color={BRAND.success} />
      </View>
      <ThemedText className="mt-5 text-center text-2xl font-bold">وصلتنا مشكلتك</ThemedText>
      <ThemedText color={BRAND.muted} className="mt-2 text-center text-sm">
        فريق الدعم هيراجعها ويتواصل معاك على رقم موبايلك.
      </ThemedText>
      <View className="mt-5 rounded-xl px-5 py-3" style={{ backgroundColor: BRAND.surface }}>
        <ThemedText color={BRAND.muted} className="text-center text-xs">
          رقم الشكوى
        </ThemedText>
        <ThemedText className="text-center text-lg font-bold" style={{ writingDirection: 'ltr' }}>
          {ticketNumber}
        </ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onDone}
        className="mt-8 h-[50px] w-full items-center justify-center rounded-xl active:opacity-80"
        style={{ backgroundColor: BRAND.primary }}>
        <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
          تمام
        </ThemedText>
      </Pressable>
    </View>
  );
}
