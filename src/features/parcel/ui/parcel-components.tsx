// features/parcel/ui/parcel-components.tsx
import { useState, type ReactNode } from 'react';
import { Pressable, Switch, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/features/account/ui/account-components';
import {
  packageSizes,
  payerOptions,
  type PackageSize,
  type Payer,
} from '@/entities/parcel/model/parcel-types';
import { BRAND } from '@/shared/config/theme';

const num = new Intl.NumberFormat('ar-EG');

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="mx-5 py-5" style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <ThemedText className="mb-3 text-right text-lg font-bold">{title}</ThemedText>
      {children}
    </View>
  );
}

// ---------- Text inputs ----------

export function LabeledInput({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  keyboardType,
  maxLength,
  multiline,
  ltr,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string | null;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  multiline?: boolean;
  ltr?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="mb-3">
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
        multiline={multiline}
        textAlign="right"
        textAlignVertical={multiline ? 'top' : 'center'}
        accessibilityLabel={label}
        style={{
          minHeight: multiline ? 84 : 48,
          borderRadius: 12,
          borderWidth: focused ? 1.5 : 1,
          borderColor: error ? '#B8432A' : focused ? BRAND.primary : BRAND.line,
          backgroundColor: BRAND.surface,
          paddingHorizontal: 14,
          paddingVertical: multiline ? 12 : 0,
          color: BRAND.text,
          fontSize: 12,
          writingDirection: ltr ? 'ltr' : undefined,
          fontFamily: 'Cairo',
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

// ---------- Single choice chips ----------

export function ChipRow<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { id: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row-reverse flex-wrap gap-2">
      {items.map((it) => {
        const on = value === it.id;
        return (
          <Pressable
            key={it.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.id)}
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

// ---------- Radio-style rows (size and payer) ----------

function RadioRow({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="mb-2 flex-row-reverse items-center gap-3 rounded-xl px-4 py-3 active:opacity-80"
      style={{
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? BRAND.primary : BRAND.line,
        backgroundColor: selected ? BRAND.primarySoft : '#FFFFFF',
      }}>
      <View
        className="h-5 w-5 items-center justify-center rounded-full"
        style={{ borderWidth: 2, borderColor: selected ? BRAND.primary : '#C9CED6' }}>
        {selected ? (
          <View
            className="h-[10px] w-[10px] rounded-full"
            style={{ backgroundColor: BRAND.primary }}
          />
        ) : null}
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{label}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {hint}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function SizeOptions({
  value,
  onChange,
}: {
  value: PackageSize;
  onChange: (v: PackageSize) => void;
}) {
  return (
    <View>
      {packageSizes.map((s) => (
        <RadioRow
          key={s.id}
          label={s.label}
          hint={s.hint}
          selected={value === s.id}
          onPress={() => onChange(s.id)}
        />
      ))}
    </View>
  );
}

export function PayerOptions({ value, onChange }: { value: Payer; onChange: (v: Payer) => void }) {
  return (
    <View>
      {payerOptions.map((p) => (
        <RadioRow
          key={p.id}
          label={p.label}
          hint={p.hint}
          selected={value === p.id}
          onPress={() => onChange(p.id)}
        />
      ))}
    </View>
  );
}

// ---------- Quantity and fragile ----------

export function Stepper({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  const btn = (icon: 'add' | 'remove', next: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icon === 'add' ? 'زيادة' : 'نقصان'}
      disabled={disabled}
      onPress={() => onChange(next)}
      className="h-9 w-9 items-center justify-center rounded-full"
      style={{ borderWidth: 1, borderColor: BRAND.line, opacity: disabled ? 0.4 : 1 }}>
      <Ionicons name={icon} size={18} color={BRAND.text} />
    </Pressable>
  );
  return (
    <View className="flex-row-reverse items-center justify-between py-2">
      <ThemedText className="text-[15px] font-bold">{label}</ThemedText>
      <View className="flex-row-reverse items-center gap-4">
        {btn('remove', value - 1, value <= min)}
        <ThemedText className="w-6 text-center text-base font-bold">{num.format(value)}</ThemedText>
        {btn('add', value + 1, value >= max)}
      </View>
    </View>
  );
}

export function SwitchRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="flex-row-reverse items-center justify-between gap-3 py-2">
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{label}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-xs">
          {hint}
        </ThemedText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#D4CFC2', true: BRAND.primary }}
        thumbColor="#FFFFFF"
        accessibilityLabel={label}
      />
    </View>
  );
}
