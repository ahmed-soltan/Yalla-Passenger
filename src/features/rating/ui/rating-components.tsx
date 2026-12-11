// features/rating/ui/rating-components.tsx
import { Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';
import { starLabels } from '@/entities/rating/model/rating-types';

const num = new Intl.NumberFormat('ar-EG');

// ---------- Stars ----------

export function StarRow({
  value,
  onChange,
  readOnly,
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
}) {
  return (
    <View>
      <View className="flex-row-reverse items-center justify-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={`${num.format(n)} نجوم، ${starLabels[n]}`}
            accessibilityState={{ selected: n <= value }}
            disabled={readOnly}
            onPress={() => onChange?.(n)}
            hitSlop={4}
            className="active:opacity-70">
            <Ionicons
              name={n <= value ? 'star' : 'star-outline'}
              size={44}
              color={n <= value ? BRAND.primary : '#C9CED6'}
            />
          </Pressable>
        ))}
      </View>
      <ThemedText
        color={value ? BRAND.text : BRAND.muted}
        className="mt-2 h-6 text-center text-base font-bold">
        {value ? starLabels[value] : 'اضغط على النجوم'}
      </ThemedText>
    </View>
  );
}

// ---------- Chips (tags and tips) ----------

export function ChipGroup({
  items,
  selected,
  onToggle,
}: {
  items: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <View className="flex-row-reverse flex-wrap gap-2">
      {items.map((it) => {
        const on = selected.includes(it.id);
        return (
          <Pressable
            key={it.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onToggle(it.id)}
            className="rounded-full px-4 py-[10px] active:opacity-80"
            style={{
              backgroundColor: on ? BRAND.primary : '#FFFFFF',
              borderWidth: 1,
              borderColor: on ? BRAND.primary : BRAND.line,
            }}>
            <ThemedText color={on ? BRAND.onPrimary : BRAND.text} className="text-[13px] font-bold">
              {it.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export const money = (piasters: number) => `${num.format(piasters / 100)} ج.م`;

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-6">
      <ThemedText className="mb-3 text-right text-base font-bold">{title}</ThemedText>
      {children}
    </View>
  );
}

// ---------- Comment ----------

export function CommentBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder="تحب تضيف تعليق؟ (اختياري)"
      placeholderTextColor={BRAND.muted}
      multiline
      maxLength={300}
      textAlign="right"
      textAlignVertical="top"
      accessibilityLabel="تعليق"
      style={{
        minHeight: 90,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: BRAND.line,
        backgroundColor: BRAND.surface,
        padding: 14,
        color: BRAND.text,
        fontSize: 12,
        fontFamily: 'Cairo',
        lineHeight: 22,
      }}
    />
  );
}
