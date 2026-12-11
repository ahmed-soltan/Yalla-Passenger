// features/help/ui/help-page.tsx
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import { EMERGENCY_NUMBER, type HelpIssue } from '@/features/help/model/help-types';
import {
  CallRow,
  DetailsForm,
  IssueRow,
  OrderChip,
  SentPanel,
} from '@/features/help/ui/help-components';
import { BRAND } from '@/shared/config/theme';
import { useHelpContext, useSendHelpRequest } from '../services/help-api';

const route = (path: string) => path as never;

export function HelpPage({ orderId }: { orderId: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const help = useHelpContext(orderId);
  const send = useSendHelpRequest(orderId);
  const [issue, setIssue] = useState<HelpIssue | null>(null);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route(`/(app)/orders/${orderId}`));
  const back = () => (issue && !send.isSuccess ? setIssue(null) : goBack());

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (issue && !send.isSuccess) {
        setIssue(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  });

  const screen = <Stack.Screen options={{ headerShown: false }} />;
  const header = (
    <View className="flex-row-reverse items-center gap-3 px-5 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        onPress={back}
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ borderWidth: 1, borderColor: BRAND.line }}>
        <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
      </Pressable>
      <ThemedText className="flex-1 text-left text-lg font-bold">مساعدة</ThemedText>
    </View>
  );

  if (help.isPending) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {screen}
        {header}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={BRAND.primary} />
        </View>
      </View>
    );
  }
  if (help.isError || !help.data) {
    return (
      <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
        {screen}
        {header}
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل المساعدة"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => help.refetch()}
        />
      </View>
    );
  }

  const h = help.data;
  const showEmergency = h.serviceType === 'RIDE' && h.isActive;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ backgroundColor: BRAND.background }}>
      {screen}
      {header}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        {send.isSuccess ? (
          <SentPanel ticketNumber={send.data.ticketNumber} onDone={goBack} />
        ) : issue ? (
          <DetailsForm
            key={issue.id}
            issue={issue}
            sending={send.isPending}
            failed={send.isError}
            onSubmit={(message) =>
              send.mutate({ issueId: issue.id, message: message || undefined })
            }
          />
        ) : (
          <>
            <OrderChip
              title={h.title}
              number={h.orderNumber}
              createdAt={h.createdAt}
              status={h.statusLabel}
            />

            {/* Quick contact while the order is still running */}
            {h.isActive && (h.captainPhone || h.supportPhone || showEmergency) ? (
              <View className="mx-5 mt-4 gap-2">
                <View className="flex-row-reverse gap-2">
                  {h.captainPhone ? (
                    <CallRow icon="call" label="اتصل بالكابتن" phone={h.captainPhone} />
                  ) : null}
                  {h.supportPhone ? (
                    <CallRow icon="headset" label="اتصل بالدعم" phone={h.supportPhone} />
                  ) : null}
                </View>
                {showEmergency ? (
                  <CallRow
                    danger
                    icon="warning"
                    label={`طوارئ، الشرطة ${EMERGENCY_NUMBER}`}
                    phone={EMERGENCY_NUMBER}
                  />
                ) : null}
              </View>
            ) : null}

            <ThemedText className="mx-5 mb-1 mt-6 text-right text-lg font-bold">
              إيه المشكلة؟
            </ThemedText>
            {h.issues.map((i) => (
              <IssueRow key={i.id} issue={i} onPress={setIssue} />
            ))}

            {!h.isActive && h.supportPhone ? (
              <View className="mx-5 mt-6">
                <CallRow icon="headset" label="تواصل مع الدعم" phone={h.supportPhone} />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
