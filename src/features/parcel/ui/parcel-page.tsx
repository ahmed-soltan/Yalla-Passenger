// features/parcel/ui/parcel-page.tsx
import { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollView, KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import type { Destination } from '@/entities/store-order/model/store-order-types';
import { DestinationSheet, RouteMap } from '@/features/store-order/ui/store-order-components';
import { LocationFields } from '@/features/ride/ui/ride-components';
import {
  PHONE_RE,
  normalizePhone,
  packageTypes,
  type PackageSize,
  type PackageType,
  type Payer,
} from '@/entities/parcel/model/parcel-types';
import {
  ChipRow,
  LabeledInput,
  PayerOptions,
  Section,
  SizeOptions,
  Stepper,
  SwitchRow,
} from '@/features/parcel/ui/parcel-components';
import { useCurrentUser } from '@/shared/services/use-current-user';
import { useReverseGeocode } from '@/features/store-order/services/use-reverse-geocode';
import { useParcelQuote } from '../services/use-parcel-quote';
import { useCreateParcel } from '../services/use-create-parcel';
import { BRAND } from '@/shared/config/theme';

const route = (path: string) => path as never;
const num = new Intl.NumberFormat('ar-EG');

export function ParcelPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const me = useCurrentUser();

  const { data: loc } = useGetUserLocation();
  const userCoords = useMemo(() => (loc ? { lat: loc.latitude, lng: loc.longitude } : null), [loc]);
  const reverse = useReverseGeocode(userCoords);

  // Route
  const [chosenPickup, setChosenPickup] = useState<Destination | null>(null);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [sheet, setSheet] = useState<'pickup' | 'destination' | null>(null);
  const current: Destination | null = useMemo(
    () =>
      userCoords
        ? {
            label: reverse.data?.label ?? 'موقعك الحالي',
            subtitle: null,
            location: userCoords,
            source: 'current',
          }
        : null,
    [userCoords, reverse.data]
  );
  const pickup = chosenPickup ?? current;

  // Receiver and package
  const [receiverName, setReceiverName] = useState('');
  const [phoneRaw, setPhoneRaw] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [packageType, setPackageType] = useState<PackageType | null>(null);
  const [size, setSize] = useState<PackageSize>('SMALL');
  const [quantity, setQuantity] = useState(1);
  const [fragile, setFragile] = useState(false);
  const [declared, setDeclared] = useState('');
  const [description, setDescription] = useState('');
  const [payer, setPayer] = useState<Payer>('SENDER');
  const [notes, setNotes] = useState('');

  const phone = normalizePhone(phoneRaw);
  const phoneValid = PHONE_RE.test(phone);
  const phoneError =
    phoneTouched && phone.length > 0 && !phoneValid
      ? 'اكتب رقم موبايل مصري صحيح، زي 01012345678'
      : null;
  const nameValid = receiverName.trim().length >= 2;

  const quote = useParcelQuote(pickup?.location ?? null, destination?.location ?? null, size, quantity);
  const create = useCreateParcel();

  const canOrder =
    !!pickup &&
    !!destination &&
    nameValid &&
    phoneValid &&
    !!packageType &&
    !!quote.data &&
    !create.isPending;

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/services'));

  const submit = () => {
    if (!pickup || !destination || !packageType) return;
    const declaredPounds = Number(normalizePhone(declared));
    create.mutate(
      {
        serviceType: 'PARCEL',
        pickup: { label: pickup.label, location: pickup.location },
        destination: { label: destination.label, location: destination.location },
        sender: { name: me.data?.fullName?.trim() || 'المرسل', phone: me.data?.phoneNumber ?? '' },
        receiver: { name: receiverName.trim(), phone },
        package: {
          type: packageType,
          size,
          description: description.trim() || undefined,
          quantity,
          isFragile: fragile,
          declaredValuePiastres: declaredPounds > 0 ? declaredPounds * 100 : undefined,
        },
        paidBy: payer,
        payments: [{ purpose: 'SERVICE_FEE', method: 'CASH' }],
        deliveryNotes: notes.trim() || undefined,
      },
      {
        onSuccess: ({ orderId }) =>
          router.replace(route(`/(app)/orders/finding-captain?orderId=${orderId}`)),
      }
    );
  };

  const fee = quote.data ? `${num.format(quote.data.shippingFeePiastres / 100)} ج.م` : null;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        className="flex-row-reverse items-center gap-3 px-5 pb-3"
        style={{ paddingTop: insets.top + 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={goBack}
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="chevron-forward" size={20} color={BRAND.text} />
        </Pressable>
        <ThemedText className="flex-1 text-right text-xl font-bold">ابعت طلبيه</ThemedText>
      </View>

      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bottomOffset={Platform.OS === 'ios' ? 150 : 180 + insets.bottom}
        contentContainerStyle={{ paddingBottom: 12 }}>
        <Section title="المسار">
          {pickup ? (
            <View className="mb-3">
              <RouteMap pickup={pickup.location} destination={destination?.location ?? null} />
            </View>
          ) : null}
          <LocationFields
            pickup={pickup}
            destination={destination}
            pickupLoading={!chosenPickup && !!userCoords && reverse.isPending}
            onPickup={() => setSheet('pickup')}
            onDestination={() => setSheet('destination')}
          />
          <ThemedText color={BRAND.muted} className="mt-2 text-right text-xs">
            المرسل: {me.data?.fullName?.trim() || 'أنت'}
            {me.data?.phoneNumber ? `، ${me.data.phoneNumber}` : ''}
          </ThemedText>
        </Section>

        <Section title="المستلم">
          <LabeledInput
            label="اسم المستلم"
            value={receiverName}
            onChange={setReceiverName}
            placeholder="مثال: أحمد محمود"
            maxLength={60}
          />
          <LabeledInput
            label="رقم موبايل المستلم"
            value={phoneRaw}
            onChange={setPhoneRaw}
            onBlur={() => setPhoneTouched(true)}
            placeholder="01012345678"
            keyboardType="phone-pad"
            maxLength={14}
            error={phoneError}
            ltr
          />
        </Section>

        <Section title="الطرد">
          <ThemedText color={BRAND.muted} className="mb-2 text-right text-xs">
            نوع الطرد
          </ThemedText>
          <ChipRow items={packageTypes} value={packageType} onChange={setPackageType} />

          <ThemedText color={BRAND.muted} className="mb-2 mt-5 text-right text-xs">
            الحجم
          </ThemedText>
          <SizeOptions value={size} onChange={setSize} />

          <View className="mt-2">
            <Stepper label="عدد القطع" value={quantity} onChange={setQuantity} />
            <SwitchRow
              label="قابل للكسر"
              hint="الكابتن هيتعامل معاه بحذر"
              value={fragile}
              onChange={setFragile}
            />
          </View>

          <View className="mt-3">
            <LabeledInput
              label="قيمة الطرد بالجنيه (اختياري)"
              value={declared}
              onChange={setDeclared}
              placeholder="مثال: 500"
              keyboardType="number-pad"
              maxLength={7}
              ltr
            />
            <LabeledInput
              label="وصف الطرد (اختياري)"
              value={description}
              onChange={setDescription}
              placeholder="مثال: علبة فيها موبايل"
              maxLength={200}
              multiline
            />
          </View>
        </Section>

        <Section title="مين هيدفع رسوم الشحن؟">
          <PayerOptions value={payer} onChange={setPayer} />
          <ThemedText color={BRAND.muted} className="mt-1 text-right text-xs">
            الدفع كاش للكابتن.
          </ThemedText>
        </Section>

        <View className="mx-5 pt-5">
          <LabeledInput
            label="ملاحظات للكابتن (اختياري)"
            value={notes}
            onChange={setNotes}
            placeholder="مثال: الدور التالت، رن الجرس"
            maxLength={200}
            multiline
          />
        </View>
      </KeyboardAwareScrollView>

      {/* Bottom bar */}
      <View
        className="px-5 pt-3"
        style={{
          borderTopWidth: 1,
          borderTopColor: BRAND.line,
          paddingBottom: insets.bottom + 12,
          backgroundColor: BRAND.background,
        }}>
        <View className="mb-3 flex-row-reverse items-center justify-between">
          <View className="flex-1">
            <ThemedText color={BRAND.muted} className="text-right text-[13px]">
              رسوم الشحن
            </ThemedText>
            <ThemedText color={BRAND.muted} className="text-right text-[11px]">
              {payer === 'SENDER' ? 'بتدفعها للكابتن عند الاستلام' : 'المستلم بيدفعها عند التسليم'}
            </ThemedText>
          </View>
          {quote.isFetching ? (
            <ActivityIndicator size="small" color={BRAND.primary} />
          ) : (
            <View className="items-end">
              <ThemedText className="text-xl font-bold">{fee ?? '—'}</ThemedText>
              {quote.data ? (
                <ThemedText color={BRAND.muted} className="text-[11px]">
                  {num.format(quote.data.etaMin)}-{num.format(quote.data.etaMax)} دقيقة
                </ThemedText>
              ) : null}
            </View>
          )}
        </View>
        {create.isError ? (
          <ThemedText color="#B8432A" className="mb-2 text-right text-xs">
            تعذر إرسال الطلب. حاول مرة أخرى.
          </ThemedText>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canOrder }}
          disabled={!canOrder}
          onPress={submit}
          className="h-[52px] items-center justify-center rounded-xl active:opacity-80"
          style={{ backgroundColor: canOrder ? BRAND.primary : BRAND.line }}>
          <ThemedText
            color={canOrder ? BRAND.onPrimary : BRAND.muted}
            className="text-base font-bold">
            {create.isPending ? 'جاري إرسال الطلب...' : 'اطلب كابتن'}
          </ThemedText>
        </Pressable>
      </View>

      <DestinationSheet
        visible={sheet === 'pickup'}
        title="مكان استلام الطرد"
        placeholder="ابحث عن مكان الاستلام"
        onClose={() => setSheet(null)}
        coords={userCoords}
        onUseCurrent={() => {
          setChosenPickup(null);
          setSheet(null);
        }}
        onSelect={(d) => {
          setChosenPickup(d);
          setSheet(null);
        }}
      />
      <DestinationSheet
        visible={sheet === 'destination'}
        title="عنوان المستلم"
        placeholder="ابحث عن عنوان المستلم"
        onClose={() => setSheet(null)}
        coords={pickup?.location ?? userCoords}
        onUseCurrent={() => setSheet(null)}
        onSelect={(d) => {
          setDestination(d);
          setSheet(null);
        }}
      />
    </KeyboardAvoidingView>
  );
}
