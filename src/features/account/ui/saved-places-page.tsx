// features/account/ui/saved-places-page.tsx
import { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetUserLocation } from '@/shared/services/use-get-user-location';
import type { Destination } from '@/entities/store-order/model/store-order-types';
import { DestinationSheet } from '@/features/store-order/ui/store-order-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import type { SavedPlace, SavedPlaceType } from '@/entities/account/model/account-types';
import { FormField, PrimaryButton, ThemedText, TopBar } from './account-components';
import { BRAND } from '@/shared/config/theme';
import { IconName } from '@/features/home/constants/home-data';
import { useReverseGeocode } from '@/features/store-order/services/use-reverse-geocode';
import { useSavedPlaces } from '../services/use-saved-places';
import { useSavePlace } from '../services/use-save-place';
import { useDeletePlace } from '../services/use-delete-place';
import { useAppAlert } from '@/shared/ui/alert';

const route = (path: string) => path as never;
const addressOf = (d: Destination) => [d.label, d.subtitle].filter(Boolean).join('، ');

function PlaceRow({
  icon,
  title,
  address,
  actionLabel,
  onPress,
}: {
  icon: IconName;
  title: string;
  address: string | null;
  actionLabel?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="mx-5 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
      style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
      <View
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <Ionicons name={icon} size={20} color={BRAND.primary} />
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{title}</ThemedText>
        <ThemedText color={BRAND.muted} className="text-right text-[13px]" numberOfLines={1}>
          {address ?? 'لسه مضفتوش'}
        </ThemedText>
      </View>
      {actionLabel ? (
        <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
          {actionLabel}
        </ThemedText>
      ) : (
        <Ionicons name="ellipsis-horizontal" size={20} color={BRAND.muted} />
      )}
    </Pressable>
  );
}

export function SavedPlacesPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const places = useSavedPlaces();
  const save = useSavePlace();
  const del = useDeletePlace();
  const { show } = useAppAlert();

  const { data: loc } = useGetUserLocation();
  const coords = useMemo(() => (loc ? { lat: loc.latitude, lng: loc.longitude } : null), [loc]);
  const reverse = useReverseGeocode(coords);
  const current: Destination | null = coords
    ? {
        label: reverse.data?.label ?? 'موقعك الحالي',
        subtitle: null,
        location: coords,
        source: 'current',
      }
    : null;

  // `target` is the place being added or changed. `pending` is an address waiting for a name.
  const [target, setTarget] = useState<{ type: SavedPlaceType; place?: SavedPlace } | null>(null);
  const [pending, setPending] = useState<Destination | null>(null);
  const [name, setName] = useState('');

  const list = places.data ?? [];
  const home = list.find((p) => p.type === 'HOME');
  const work = list.find((p) => p.type === 'WORK');
  const others = list.filter((p) => p.type === 'OTHER');

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)/account'));

  const choose = (d: Destination) => {
    if (!target) return;
    // A new "other" place needs a name. Home, Work and edits already have one.
    if (target.type === 'OTHER' && !target.place) {
      setPending(d);
      setName('');
      return;
    }
    save.mutate({
      id: target.place?.id,
      type: target.type,
      name: target.place?.name ?? (target.type === 'HOME' ? 'البيت' : 'الشغل'),
      address: addressOf(d),
      location: d.location,
    });
    setTarget(null);
  };

  const saveNamed = () => {
    if (!pending || name.trim().length < 2) return;
    save.mutate({
      type: 'OTHER',
      name: name.trim(),
      address: addressOf(pending),
      location: pending.location,
    });
    setPending(null);
    setTarget(null);
  };

  const openActions = (p: SavedPlace) =>
    show(p.name, p.address, [
      { text: 'تغيير العنوان', onPress: () => setTarget({ type: p.type, place: p }) },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: () =>
          show('تحذف المكان ده؟', p.name, [
            { text: 'إلغاء', style: 'cancel' },
            { text: 'حذف', style: 'destructive', onPress: () => del.mutate(p.id) },
          ]),
      },
      { text: 'إلغاء', style: 'cancel' },
    ]);

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <TopBar title="الأماكن المحفوظة" onBack={goBack} />

      {places.isPending ? (
        <ActivityIndicator color={BRAND.primary} style={{ marginTop: 48 }} />
      ) : places.isError ? (
        <StatePanel
          icon="cloud-offline-outline"
          title="تعذر تحميل الأماكن"
          message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
          actionLabel="إعادة المحاولة"
          onAction={() => places.refetch()}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <ThemedText color={BRAND.muted} className="mx-5 mb-2 text-right text-sm">
            احفظ أماكنك المهمة واختارها بضغطة واحدة وإنت بتطلب.
          </ThemedText>

          <PlaceRow
            icon="home-outline"
            title="البيت"
            address={home?.address ?? null}
            actionLabel={home ? undefined : 'إضافة'}
            onPress={() => (home ? openActions(home) : setTarget({ type: 'HOME' }))}
          />
          <PlaceRow
            icon="briefcase-outline"
            title="الشغل"
            address={work?.address ?? null}
            actionLabel={work ? undefined : 'إضافة'}
            onPress={() => (work ? openActions(work) : setTarget({ type: 'WORK' }))}
          />

          {others.length ? (
            <ThemedText
              color={BRAND.muted}
              className="mx-5 mb-1 mt-6 text-right text-[13px] font-bold">
              أماكن تانية
            </ThemedText>
          ) : null}
          {others.map((p) => (
            <PlaceRow
              key={p.id}
              icon="bookmark-outline"
              title={p.name}
              address={p.address}
              onPress={() => openActions(p)}
            />
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={() => setTarget({ type: 'OTHER' })}
            className="mx-5 mt-6 h-12 flex-row-reverse items-center justify-center gap-2 rounded-xl active:opacity-70"
            style={{ borderWidth: 1, borderColor: BRAND.line }}>
            <Ionicons name="add" size={20} color={BRAND.text} />
            <ThemedText className="text-[15px] font-bold">إضافة مكان جديد</ThemedText>
          </Pressable>
          {save.isError || del.isError ? (
            <ThemedText color="#B8432A" className="mx-5 mt-3 text-right text-xs">
              حصلت مشكلة. حاول مرة أخرى.
            </ThemedText>
          ) : null}
        </ScrollView>
      )}

      {/* Search for the address (saved places are hidden here, they are what we are editing) */}
      <DestinationSheet
        visible={!!target && !pending}
        title={
          target?.type === 'HOME'
            ? 'عنوان البيت'
            : target?.type === 'WORK'
              ? 'عنوان الشغل'
              : 'عنوان المكان'
        }
        placeholder="ابحث عن العنوان"
        showSaved={false}
        showCurrent={!!current}
        onClose={() => setTarget(null)}
        coords={coords}
        onUseCurrent={() => current && choose(current)}
        onSelect={choose}
      />

      {/* Name for a new "other" place */}
      <Modal
        visible={!!pending}
        transparent
        animationType="fade"
        onRequestClose={() => setPending(null)}>
        <View
          className="flex-1 justify-center px-6"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <View className="rounded-2xl p-5" style={{ backgroundColor: BRAND.background }}>
            <ThemedText className="mb-1 text-right text-lg font-bold">اسم المكان</ThemedText>
            <ThemedText color={BRAND.muted} className="mb-4 text-right text-xs" numberOfLines={2}>
              {pending ? addressOf(pending) : ''}
            </ThemedText>
            <FormField
              label="مثال: بيت أهلي، النادي"
              value={name}
              onChange={setName}
              maxLength={30}
              autoFocus
            />
            <PrimaryButton label="حفظ" disabled={name.trim().length < 2} onPress={saveNamed} />
            <Pressable
              accessibilityRole="button"
              onPress={() => setPending(null)}
              className="mt-1 h-11 items-center justify-center">
              <ThemedText color={BRAND.muted} className="text-[15px] font-bold">
                إلغاء
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
