// features/account/ui/account-components.tsx
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/ui/text';
import { BRAND } from '@/shared/config/theme';
import { IconName } from '@/features/home/constants/home-data';

// Text with an explicit color so these screens don't depend on theme tokens.
export function ThemedText({
  color = BRAND.text,
  style,
  ...rest
}: ComponentProps<typeof Text> & { color?: string }) {
  return <Text {...rest} style={[{ color, fontFamily: "Cairo" }, style]} />;
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <ThemedText color={BRAND.muted} className="mb-2 mt-6 px-5 text-right text-sm font-bold">
      {children}
    </ThemedText>
  );
}

// A grouped list: one rounded panel, rows separated by thin lines (no card per row).
export function SettingsGroup({ children }: { children: ReactNode }) {
  return (
    <View
      className="mx-5 overflow-hidden rounded-[20px]"
      style={{ backgroundColor: BRAND.surface, borderWidth: 1, borderColor: BRAND.line }}>
      {children}
    </View>
  );
}

type SettingsRowProps = {
  icon: IconName;
  label: string;
  hint?: string; // second line under the label
  value?: string; // short text on the far side
  tag?: string; // small pill on the far side
  destructive?: boolean;
  last?: boolean;
  onPress: () => void;
};

export function SettingsRow({
  icon,
  label,
  hint,
  value,
  tag,
  destructive,
  last,
  onPress,
}: SettingsRowProps) {
  const color = destructive ? '#B8432A' : BRAND.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[56px] flex-row-reverse items-center gap-3 px-4 py-3 active:opacity-70"
      style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: BRAND.line }}>
      <View
        className="h-9 w-9 items-center justify-center rounded-full"
        style={{ backgroundColor: destructive ? 'rgba(184,67,42,0.1)' : BRAND.primarySoft }}>
        <Ionicons name={icon} size={18} color={destructive ? '#B8432A' : BRAND.primary} />
      </View>
      <View className="flex-1">
        <ThemedText color={color} className="text-right text-[15px] font-bold">
          {label}
        </ThemedText>
        {hint ? (
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            {hint}
          </ThemedText>
        ) : null}
      </View>
      {value ? (
        <ThemedText color={BRAND.muted} className="text-sm">
          {value}
        </ThemedText>
      ) : null}
      {tag ? (
        <View className="rounded-full px-3 py-[2px]" style={{ backgroundColor: BRAND.successBg }}>
          <ThemedText color={BRAND.success} className="text-xs font-bold">
            {tag}
          </ThemedText>
        </View>
      ) : null}
      {!destructive ? <Ionicons name="chevron-back" size={18} color={BRAND.muted} /> : null}
    </Pressable>
  );
}

// ---------- Shared by the account screens ----------

export function TopBar({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack: () => void;
  right?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-row-reverse items-center gap-3 px-5 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        onPress={onBack}
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ borderWidth: 1, borderColor: BRAND.line }}>
        <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
      </Pressable>
      <ThemedText className="flex-1 text-right text-xl font-bold">{title}</ThemedText>
      {right}
    </View>
  );
}

export function FormField({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  keyboardType,
  maxLength,
  ltr,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string | null;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  ltr?: boolean;
  autoFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="mb-4">
      <ThemedText color={BRAND.muted} className="mb-1 text-right text-xs">
        {label}
      </ThemedText>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        placeholder={placeholder}
        placeholderTextColor={BRAND.muted}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoFocus={autoFocus}
        autoCapitalize="none"
        textAlign="right"
        accessibilityLabel={label}
        style={{
          height: 50,
          borderRadius: 12,
          borderWidth: focused ? 1.5 : 1,
          borderColor: error ? '#B8432A' : focused ? BRAND.primary : BRAND.line,
          backgroundColor: BRAND.surface,
          paddingHorizontal: 14,
          color: BRAND.text,
          fontFamily: "Cairo",
          fontSize: 12,
          writingDirection: ltr ? 'ltr' : undefined,
        }}
      />
      {error ? (
        <ThemedText color="#B8432A" className="mt-1 text-right text-xs">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-[52px] items-center justify-center rounded-xl active:opacity-80"
      style={{ backgroundColor: disabled ? BRAND.line : danger ? '#B8432A' : BRAND.primary }}>
      <ThemedText color={disabled ? BRAND.muted : '#FFFFFF'} className="text-base font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}
