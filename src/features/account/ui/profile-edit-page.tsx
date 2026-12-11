// features/account/ui/profile-edit-page.tsx
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Your existing uploader. Adjust the path to wherever image-uploader.tsx lives.
import { DateField } from '@/shared/ui/date-field';
import {
  FormField,
  PrimaryButton,
  ThemedText,
  TopBar,
} from '@/features/account/ui/account-components';
import { useCurrentUser } from '@/shared/services/use-current-user';
import { useUpdateProfile } from '../services/use-update-profile';
import { ProfileForm, profileSchema } from '@/entities/account/model/account-types';
import { BRAND } from '@/shared/config/theme';
import { ImageUploader } from '@/shared/ui/file-upload/image-uploader';

const route = (path: string) => path as never;

const genders = [
  { id: 'MALE', label: 'ذكر' },
  { id: 'FEMALE', label: 'أنثى' },
] as const;

function formatDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function ProfileEditPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useCurrentUser();
  const update = useUpdateProfile();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: { fullName: '', email: '', dateOfBirth: '', gender: 'MALE', avatarUrl: '' },
    // Fills the form when the profile loads, and keeps what the person already typed.
    values: user.data
      ? {
          fullName: user.data.fullName ?? '',
          email: user.data.email ?? '',
          dateOfBirth: user.data.dateOfBirth ?? '',
          gender: user.data.gender ?? 'MALE',
          avatarUrl: user.data.avatarUrl ?? '',
        }
      : undefined,
    resetOptions: { keepDirtyValues: true },
  });

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/account'));

  const onSubmit = (v: ProfileForm) =>
    update.mutate(
      {
        fullName: v.fullName.trim(),
        email: v.email.trim() || null,
        dateOfBirth: v.dateOfBirth || null,
        gender: v.gender,
        avatarUrl: v.avatarUrl || '',
      },
      { onSuccess: goBack }
    );

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <TopBar title="بياناتك الشخصية" onBack={goBack} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
        <Controller
          control={control}
          name="avatarUrl"
          render={({ field: { value, onChange } }) => (
            <View className="mb-6 items-center">
              <ImageUploader
                className="flex items-center justify-center"
                name="passenger-avatar"
                variant="avatar"
                size="lg"
                fallback={user.data?.fullName?.trim().charAt(0) || '؟'}
                value={value || undefined}
                onUploadComplete={(_, url) => {
                  setUploadError(null);
                  onChange(url);
                }}
                onError={() => setUploadError('تعذر رفع الصورة، حاول مرة أخرى.')}
              />
              {uploadError ? (
                <ThemedText color="#B8432A" className="mt-2 text-center text-xs">
                  {uploadError}
                </ThemedText>
              ) : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="fullName"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="الاسم بالكامل"
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.fullName?.message}
              maxLength={60}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="البريد الإلكتروني (اختياري)"
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              ltr
            />
          )}
        />

        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field: { value, onChange } }) => (
            <View className="mb-4">
              <ThemedText color={BRAND.muted} className="mb-1 text-right text-xs">
                تاريخ الميلاد (اختياري)
              </ThemedText>
              <DateField
                value={value ? new Date(`${value}T00:00:00`) : undefined}
                placeholder="مثال: 15/04/1995"
                onChange={(d) => onChange(formatDate(d))}
              />
              {errors.dateOfBirth?.message ? (
                <ThemedText color="#B8432A" className="mt-1 text-right text-xs">
                  {errors.dateOfBirth.message}
                </ThemedText>
              ) : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="gender"
          render={({ field: { value, onChange } }) => (
            <View className="mb-4">
              <ThemedText color={BRAND.muted} className="mb-1 text-right text-xs">
                النوع
              </ThemedText>
              <View className="flex-row-reverse gap-2">
                {genders.map((g) => {
                  const on = value === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      onPress={() => onChange(g.id)}
                      className="h-[50px] flex-1 items-center justify-center rounded-xl active:opacity-80"
                      style={{
                        borderWidth: on ? 1.5 : 1,
                        borderColor: on ? BRAND.primary : BRAND.line,
                        backgroundColor: on ? BRAND.primarySoft : '#FFFFFF',
                      }}>
                      <ThemedText className="text-[15px] font-bold">{g.label}</ThemedText>
                    </Pressable>
                  );
                })}
              </View>
              {errors.gender?.message ? (
                <ThemedText color="#B8432A" className="mt-1 text-right text-xs">
                  {errors.gender.message}
                </ThemedText>
              ) : null}
            </View>
          )}
        />

        {/* The phone number identifies the account, so changing it goes through support */}
        <View className="mt-2 rounded-xl px-4 py-3" style={{ backgroundColor: BRAND.surface }}>
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            رقم الموبايل
          </ThemedText>
          <ThemedText
            className="text-right text-[15px] font-bold"
            style={{ writingDirection: 'ltr', textAlign: 'right' }}>
            {user.data?.phoneNumber ?? '—'}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(route('/(app)/support'))}>
            <ThemedText color={BRAND.primary} className="mt-1 text-right text-xs font-bold">
              عايز تغيّر الرقم؟ كلّم الدعم
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>

      <View
        className="px-5 pt-3"
        style={{
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: insets.bottom + 12,
        }}>
        {update.isError ? (
          <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
            تعذر حفظ التغييرات. حاول مرة أخرى.
          </ThemedText>
        ) : null}
        <PrimaryButton
          label={update.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          disabled={!isDirty || update.isPending || user.isPending}
          onPress={handleSubmit(onSubmit)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
