// features/store-order/ui/store-order-components.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Your existing uploader. Adjust the path to wherever image-uploader.tsx lives.
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { formatRating, type StoreTypeConfig } from '@/entities/stores/model/store-types';
import type {
  LatLng,
  PlaceSuggestion,
  StoreDetails,
  Destination,
} from '@/entities/store-order/model/store-order-types';
import { BRAND } from '@/shared/config/theme';
import { usePlaceSuggestions } from '../services/use-place-suggestions';
import { useSavedPlaces } from '@/features/account/services/use-saved-places';
import { resolvePlace } from '@/entities/store-order/api/store-order-api';
import { ImageUploader } from '@/shared/ui/file-upload/image-uploader';
import { BRAND_MAP_STYLE } from '@/shared/config/map-style';

const num = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });
const toMap = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });
export const formatDistance = (m: number) =>
  m < 1000 ? `${num.format(Math.round(m / 10) * 10)} متر` : `${num.format(m / 1000)} كم`;

// ---------- Store header ----------

export function StoreHero({
  store,
  config,
  onBack,
  top,
}: {
  store: StoreDetails;
  config: StoreTypeConfig;
  onBack: () => void;
  top: number;
}) {
  return (
    <View>
      <View
        className="h-[200px] items-center justify-center"
        style={{ backgroundColor: config.tint }}>
        {store.imageUrl ? (
          <Image
            source={{ uri: store.imageUrl }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        ) : (
          <Ionicons name={config.icon} size={56} color={BRAND.primary} style={{ opacity: 0.5 }} />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={onBack}
          className="absolute right-4 h-10 w-10 items-center justify-center rounded-full"
          style={{ top, backgroundColor: '#FFFFFF' }}>
          <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
        </Pressable>
      </View>

      <View
        className="mx-5 pb-4 pt-4"
        style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
        <ThemedText className="text-right text-2xl font-bold">{store.name}</ThemedText>
        {store.cuisine ? (
          <ThemedText color={BRAND.muted} className="text-right text-sm">
            {store.cuisine}
          </ThemedText>
        ) : null}
        <View className="mt-3 flex-row-reverse flex-wrap items-center gap-4">
          {store.rating != null ? (
            <View className="flex-row-reverse items-center gap-1">
              <Ionicons name="star" size={14} color={BRAND.primary} />
              <ThemedText className="text-[13px] font-bold">
                {formatRating(store.rating)} ({num.format(store.ratingCount ?? 0)})
              </ThemedText>
            </View>
          ) : null}
          {store.distanceMeters != null ? (
            <View className="flex-row-reverse items-center gap-1">
              <Ionicons name="location-outline" size={14} color={BRAND.muted} />
              <ThemedText color={BRAND.muted} className="text-[13px]">
                {formatDistance(store.distanceMeters)}
              </ThemedText>
            </View>
          ) : null}
          <View className="flex-row-reverse items-center gap-1">
            <Ionicons name="time-outline" size={14} color={BRAND.muted} />
            <ThemedText color={BRAND.muted} className="text-[13px]">
              التحضير {num.format(store.prepMinutes)} د
            </ThemedText>
          </View>
        </View>
        <ThemedText
          color={store.isOpen ? BRAND.success : '#B8432A'}
          className="mt-2 text-right text-[13px] font-bold">
          {store.isOpen ? 'مفتوح' : 'مغلق دلوقتي'}
          {store.statusText ? `، ${store.statusText}` : ''}
        </ThemedText>
      </View>
    </View>
  );
}

// ---------- Map preview ----------

export function RouteMap({ pickup, destination }: { pickup: LatLng; destination: LatLng | null }) {
  const [map, setMap] = useState<MapView | null>(null);

  useEffect(() => {
    const pts = destination ? [pickup, destination] : [pickup];
    const t = setTimeout(
      () =>
        map?.fitToCoordinates(pts.map(toMap), {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        }),
      250
    );
    return () => clearTimeout(t);
  }, [map, pickup, destination]);

  return (
    <View
      className="h-[170px] overflow-hidden rounded-xl"
      style={{ borderWidth: 1, borderColor: BRAND.line }}>
      <MapView
        ref={setMap}
        provider={PROVIDER_GOOGLE}
        customMapStyle={BRAND_MAP_STYLE}
        style={{ flex: 1 }}
        initialRegion={{ ...toMap(pickup), latitudeDelta: 0.02, longitudeDelta: 0.02 }}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}>
        <Marker coordinate={toMap(pickup)} title="الاستلام" pinColor={BRAND.primary} />
        {destination ? (
          <Marker coordinate={toMap(destination)} title="التوصيل" pinColor={BRAND.dark} />
        ) : null}
      </MapView>
    </View>
  );
}

// ---------- Pickup and destination ----------

export function RouteRows({
  store,
  destination,
  destinationLoading,
  onChange,
}: {
  store: StoreDetails;
  destination: Destination | null;
  destinationLoading: boolean;
  onChange: () => void;
}) {
  return (
    <View className="mt-4">
      <View className="flex-row-reverse gap-3">
        <View className="items-center pt-[6px]">
          <View
            className="h-[10px] w-[10px] rounded-full"
            style={{ backgroundColor: BRAND.dark }}
          />
          <View className="my-1 w-[2px] flex-1" style={{ backgroundColor: BRAND.line }} />
          <View className="h-[10px] w-[10px]" style={{ backgroundColor: BRAND.primary }} />
        </View>
        <View className="flex-1">
          <View className="pb-4">
            <ThemedText color={BRAND.muted} className="text-right text-xs">
              الاستلام من
            </ThemedText>
            <ThemedText className="text-right text-[15px] font-bold">{store.name}</ThemedText>
            <ThemedText color={BRAND.muted} className="text-right text-[13px]">
              {store.address}
            </ThemedText>
          </View>
          <View className="flex-row-reverse items-center justify-between gap-3">
            <View className="flex-1">
              <ThemedText color={BRAND.muted} className="text-right text-xs">
                التوصيل إلى
              </ThemedText>
              {destinationLoading ? (
                <ThemedText color={BRAND.muted} className="text-right text-[15px]">
                  بنحدد موقعك...
                </ThemedText>
              ) : destination ? (
                <>
                  <ThemedText className="text-right text-[15px] font-bold" numberOfLines={1}>
                    {destination.source === 'current' ? 'موقعي الحالي' : destination.label}
                  </ThemedText>
                  <ThemedText
                    color={BRAND.muted}
                    className="text-right text-[13px]"
                    numberOfLines={1}>
                    {destination.source === 'current'
                      ? destination.label
                      : (destination.subtitle ?? '')}
                  </ThemedText>
                </>
              ) : (
                <ThemedText color="#B8432A" className="text-right text-[15px] font-bold">
                  اختار عنوان التوصيل
                </ThemedText>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onChange}
              hitSlop={10}
              className="rounded-lg px-3 py-2"
              style={{ backgroundColor: BRAND.surface }}>
              <ThemedText color={BRAND.primary} className="text-[13px] font-bold">
                {destination ? 'تغيير' : 'اختيار'}
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

// ---------- Destination search (Google Places autocomplete via the backend) ----------

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const newToken = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function DestinationSheet({
  visible,
  onClose,
  coords,
  onUseCurrent,
  onSelect,
  onPickOnMap,
  showCurrent = true,
  showSaved = true,
  title = 'عنوان التوصيل',
  placeholder = 'ابحث عن شارع أو مكان',
}: {
  visible: boolean;
  onClose: () => void;
  coords: LatLng | null;
  onUseCurrent: () => void;
  onSelect: (d: Destination) => void;
  onPickOnMap?: () => void; // shows an "اختار من الخريطة" row when given
  showCurrent?: boolean; // the "استخدم موقعي الحالي" row
  showSaved?: boolean; // saved places (البيت، الشغل) above the suggestions
  title?: string;
  placeholder?: string;
}) {
  const insets = useSafeAreaInsets();
  const saved = useSavedPlaces();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  // One session per search, so Google bills autocomplete plus the details call once.
  const [token, setToken] = useState(newToken);
  const [resolving, setResolving] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const resetState = () => {
    setToken(newToken());
    setText('');
    setFailed(false);
  };

  const { data, isFetching, isError } = usePlaceSuggestions(q, coords, token);
  const items = useMemo(() => (q.length >= 2 ? (data ?? []) : []), [q, data]);

  const pick = async (s: PlaceSuggestion) => {
    setResolving(s.placeId);
    setFailed(false);
    try {
      const place = await resolvePlace(s.placeId, token);
      onSelect({
        label: s.primary,
        subtitle: s.secondary,
        location: place.location,
        source: 'search',
      });
    } catch {
      setFailed(true);
    } finally {
      setResolving(null);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} onShow={resetState}>
      <View
        className="flex-1"
        style={{ backgroundColor: BRAND.background, paddingTop: insets.top + 8 }}>
        <View className="mx-5 flex-row-reverse items-center justify-between">
          <ThemedText className="text-xl font-bold">{title}</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إغلاق"
            onPress={onClose}
            hitSlop={10}>
            <Ionicons name="close" size={26} color={BRAND.text} />
          </Pressable>
        </View>

        <View
          className="mx-5 mt-4 h-[50px] flex-row-reverse items-center gap-3 rounded-xl px-4"
          style={{ backgroundColor: BRAND.surface, borderWidth: 1, borderColor: BRAND.line }}>
          <Ionicons name="search-outline" size={20} color={BRAND.muted} />
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            placeholder={placeholder}
            placeholderTextColor={BRAND.muted}
            textAlign="right"
            returnKeyType="search"
            accessibilityLabel="بحث عن عنوان"
            style={{ flex: 1, color: BRAND.text, fontSize: 12, fontFamily: 'Cairo' }}
          />
          {isFetching ? <ActivityIndicator size="small" color={BRAND.primary} /> : null}
        </View>

        {showCurrent ? (
          <Pressable
            accessibilityRole="button"
            onPress={onUseCurrent}
            className="mx-5 mt-2 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
            style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
            <Ionicons name="navigate" size={20} color={BRAND.primary} />
            <ThemedText className="flex-1 text-right text-[15px] font-bold">
              استخدم موقعي الحالي
            </ThemedText>
          </Pressable>
        ) : null}
        {onPickOnMap ? (
          <Pressable
            accessibilityRole="button"
            onPress={onPickOnMap}
            className="mx-5 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
            style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
            <Ionicons name="map-outline" size={20} color={BRAND.primary} />
            <ThemedText className="flex-1 text-right text-[15px] font-bold">
              اختار من الخريطة
            </ThemedText>
          </Pressable>
        ) : null}

        {showSaved && q.length < 2 && saved.data?.length
          ? saved.data.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                onPress={() =>
                  onSelect({
                    label: p.name,
                    subtitle: p.address,
                    location: p.location,
                    source: 'saved',
                  })
                }
                className="mx-5 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
                style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
                <Ionicons
                  name={
                    p.type === 'HOME'
                      ? 'home-outline'
                      : p.type === 'WORK'
                        ? 'briefcase-outline'
                        : 'bookmark-outline'
                  }
                  size={20}
                  color={BRAND.primary}
                />
                <View className="flex-1">
                  <ThemedText className="text-right text-[15px] font-bold">{p.name}</ThemedText>
                  <ThemedText
                    color={BRAND.muted}
                    className="text-right text-[13px]"
                    numberOfLines={1}>
                    {p.address}
                  </ThemedText>
                </View>
              </Pressable>
            ))
          : null}

        <FlatList
          data={items}
          keyExtractor={(s) => s.placeId}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => pick(item)}
              disabled={!!resolving}
              className="mx-5 flex-row-reverse items-center gap-3 py-4 active:opacity-60"
              style={{ borderBottomWidth: 1, borderBottomColor: BRAND.line }}>
              <Ionicons name="location-outline" size={20} color={BRAND.muted} />
              <View className="flex-1">
                <ThemedText className="text-right text-[15px] font-bold">{item.primary}</ThemedText>
                {item.secondary ? (
                  <ThemedText color={BRAND.muted} className="text-right text-[13px]">
                    {item.secondary}
                  </ThemedText>
                ) : null}
              </View>
              {resolving === item.placeId ? (
                <ActivityIndicator size="small" color={BRAND.primary} />
              ) : null}
            </Pressable>
          )}
          ListEmptyComponent={
            <ThemedText
              color={failed || isError ? '#B8432A' : BRAND.muted}
              className="mx-5 mt-8 text-center text-sm">
              {failed || isError
                ? 'حصلت مشكلة. جرّب تاني.'
                : q.length < 2
                  ? 'اكتب حرفين على الأقل عشان نبدأ البحث.'
                  : isFetching
                    ? ''
                    : 'مفيش نتايج. جرّب كلمة تانية.'}
            </ThemedText>
          }
        />
      </View>
    </Modal>
  );
}

// ---------- Order text ----------

export function OrderInput({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="mt-4">
      <ThemedText className="mb-2 text-right text-[15px] font-bold">{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={BRAND.muted}
        multiline
        textAlign="right"
        textAlignVertical="top"
        maxLength={600}
        accessibilityLabel={label}
        style={{
          minHeight: 120,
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
      <ThemedText color={BRAND.muted} className="mt-2 text-right text-xs">
        اكتب كل صنف في سطر لو تحب. الكابتن هيشتريها لك ويتواصل معاك لو في حاجة مش موجودة.
      </ThemedText>
    </View>
  );
}

// ---------- Photo attachments (uses the app's existing ImageUploader) ----------

export const MAX_ATTACHMENTS = 3;

export function AttachmentUploaders({
  label,
  hint,
  attachments,
  onChange,
  error,
  onError,
}: {
  label: string;
  hint: string;
  attachments: ({ fileId: string; url: string } | null)[];
  onChange: (index: number, fileId: string, url: string) => void;
  error: string | null;
  onError: () => void;
}) {
  // Show the filled slots plus one empty slot, up to the maximum.
  const visible = Math.min(MAX_ATTACHMENTS, attachments.filter(Boolean).length + 1);
  return (
    <View className="mt-5 self-end">
      <ThemedText className="mb-1 text-right text-[15px] font-bold">{label}</ThemedText>
      <ThemedText color={BRAND.muted} className="mb-3 text-right text-xs leading-5">
        {hint}
      </ThemedText>
      <View className="gap-3">
        {Array.from({ length: visible }, (_, i) => (
          <ImageUploader
            key={i}
            name={`store-order-attachment-${i}`}
            variant="compact"
            size="lg"
            shape="square"
            label={attachments[i] ? 'غيّر الصورة' : 'أضف صورة'}
            onUploadComplete={(fileId, url) => onChange(i, fileId, url)}
            onError={onError}
          />
        ))}
      </View>
      {error ? (
        <ThemedText color="#B8432A" className="mt-2 text-right text-xs">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}
