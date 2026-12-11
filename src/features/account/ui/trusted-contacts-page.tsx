// features/account/ui/trusted-contacts-page.tsx
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { StatePanel } from '@/features/stores/ui/stores-components';
import { PHONE_RE, normalizePhone } from '@/entities/parcel/model/parcel-types';

import { MAX_TRUSTED_CONTACTS } from '@/entities/account/model/account-types';
import {
  FormField,
  PrimaryButton,
  ThemedText,
  TopBar,
} from '@/features/account/ui/account-components';
import { useTrustedContacts } from '../services/use-trusted-contacts';
import { useAddContact } from '../services/use-add-contact';
import { useDeleteContact } from '../services/use-delete-contact';
import { BRAND } from '@/shared/config/theme';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;

export function TrustedContactsPage() {
  const router = useRouter();
  const contacts = useTrustedContacts();
  const add = useAddContact();
  const del = useDeleteContact();
  const { show } = useAppAlert();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phoneRaw, setPhoneRaw] = useState('');
  const [touched, setTouched] = useState(false);

  const phone = normalizePhone(phoneRaw);
  const phoneOk = PHONE_RE.test(phone);
  const list = contacts.data ?? [];
  const full = list.length >= MAX_TRUSTED_CONTACTS;
  const canSave = name.trim().length >= 2 && phoneOk && !add.isPending;

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/account'));
  const close = () => {
    setOpen(false);
    setName('');
    setPhoneRaw('');
    setTouched(false);
  };
  const save = () => add.mutate({ name: name.trim(), phone }, { onSuccess: close });
  const confirmRemove = (id: string, n: string) =>
    show('تشيل الشخص ده؟', n, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'شيل', style: 'destructive', onPress: () => del.mutate(id) },
    ]);

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <TopBar title="جهات اتصال موثوقة" onBack={goBack} />

      {contacts.isPending ? (
        <ActivityIndicator color={BRAND.primary} style={{ marginTop: 48 }} />
      ) : contacts.isError ? (
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل القائمة"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => contacts.refetch()}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}>
          <ThemedText color={BRAND.muted} className="mx-5 mb-3 text-right text-sm leading-6">
            ضيف لحد {MAX_TRUSTED_CONTACTS} أشخاص تثق فيهم. تقدر تشاركهم رحلتك عشان يتابعوها لحد ما
            توصل.
          </ThemedText>

          {list.length === 0 ? (
            <StatePanel
              icon="shield-checkmark-outline"
              title="لسه مفيش حد"
              message="ضيف شخص عشان يطمّن عليك وقت المشاوير."
            />
          ) : (
            list.map((c) => (
              <View
                key={c.id}
                className="mx-5 flex-row-reverse items-center gap-3 py-4"
                style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
                <View
                  className="h-11 w-11 items-center justify-center rounded-full"
                  style={{ backgroundColor: BRAND.primarySoft }}>
                  <ThemedText color={BRAND.primary} className="text-lg font-bold">
                    {c.name.charAt(0)}
                  </ThemedText>
                </View>
                <View className="flex-1">
                  <ThemedText className="text-right text-[15px] font-bold">{c.name}</ThemedText>
                  <ThemedText
                    color={BRAND.muted}
                    className="text-right text-[13px]"
                    style={{ writingDirection: 'ltr', textAlign: 'right' }}>
                    {c.phone}
                  </ThemedText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`شيل ${c.name}`}
                  onPress={() => confirmRemove(c.id, c.name)}
                  hitSlop={10}>
                  <Ionicons name="trash-outline" size={20} color="#B8432A" />
                </Pressable>
              </View>
            ))
          )}

          <View className="mx-5 mt-6">
            <PrimaryButton
              label={full ? `وصلت للحد الأقصى (${MAX_TRUSTED_CONTACTS})` : 'إضافة شخص'}
              disabled={full}
              onPress={() => setOpen(true)}
            />
          </View>
        </ScrollView>
      )}

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <KeyboardAvoidingView
          className="flex-1 px-5"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ backgroundColor: BRAND.background, paddingTop: 56 }}>
          <View className="mb-5 flex-row-reverse items-center justify-between">
            <ThemedText className="text-xl font-bold">إضافة شخص موثوق</ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إغلاق"
              onPress={close}
              hitSlop={10}>
              <Ionicons name="close" size={26} color={BRAND.text} />
            </Pressable>
          </View>
          <FormField
            label="الاسم"
            value={name}
            onChange={setName}
            placeholder="مثال: ماما"
            maxLength={40}
            autoFocus
          />
          <FormField
            label="رقم الموبايل"
            value={phoneRaw}
            onChange={setPhoneRaw}
            onBlur={() => setTouched(true)}
            placeholder="01012345678"
            keyboardType="phone-pad"
            maxLength={14}
            ltr
            error={touched && phone.length > 0 && !phoneOk ? 'اكتب رقم موبايل مصري صحيح' : null}
          />
          {add.isError ? (
            <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
              تعذر الحفظ. حاول مرة أخرى.
            </ThemedText>
          ) : null}
          <PrimaryButton
            label={add.isPending ? 'جاري الحفظ...' : 'حفظ'}
            disabled={!canSave}
            onPress={save}
          />
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
