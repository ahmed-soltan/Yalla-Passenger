// features/tracking/ui/tracking-components.tsx
import { useEffect, useState } from 'react';
import { Linking, Pressable, Share, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { AnimatedRegion, Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { ThemedText } from '@/features/account/ui/account-components';
import { LatLng } from '@/entities/store-order/model/store-order-types';
import { BRAND } from '@/shared/config/theme';
import { serviceCopy, ServiceType } from '@/entities/tracking/model/service-config';
import { stepIndex, TrackingSnapshot } from '@/entities/tracking/model/tracking-types';
import { formatRating } from '@/entities/stores/model/store-types';
import { BRAND_MAP_STYLE } from '@/shared/config/map-style';

const num = new Intl.NumberFormat('ar-EG');
const toMap = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });

// ---------- Map ----------

// A round or rounded-square badge with an icon and a small label under it.
function MapBadge({
  icon,
  bg,
  label,
  square,
}: {
  icon: 'car' | 'storefront' | 'location' | 'home' | 'flag' | 'cube' | 'person';
  bg: string;
  label: string;
  square?: boolean;
}) {
  return (
    <View style={{ width: 96, height: 58, alignItems: 'center' }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: square ? 10 : 18,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: '#FFFFFF',
        }}>
        <Ionicons name={icon} size={18} color="#FFFFFF" />
      </View>
      <View
        style={{
          marginTop: 4,
          backgroundColor: '#FFFFFF',
          borderRadius: 6,
          paddingHorizontal: 6,
          paddingVertical: 1,
          borderWidth: 1,
          borderColor: BRAND.line,
        }}>
        <ThemedText className="text-[11px] font-bold">{label}</ThemedText>
      </View>
    </View>
  );
}

const BADGE_ANCHOR = { x: 0.5, y: 18 / 58 }; // the badge center sits on the coordinate

export function TrackingMap({
  data,
  bottomPadding,
}: {
  data: TrackingSnapshot;
  bottomPadding: number;
}) {
  // A callback ref stored in state: no useRef, so nothing reads a ref while rendering.
  const [map, setMap] = useState<MapView | null>(null);
  const cap = data.captainLocation?.location ?? data.pickup.location;
  const { pickup, destination } = data;

  // The captain marker glides between updates instead of jumping.
  const [animated] = useState(
    () =>
      new AnimatedRegion({
        latitude: cap.lat,
        longitude: cap.lng,
        latitudeDelta: 0,
        longitudeDelta: 0,
      })
  );
  useEffect(() => {
    if (data.captainLocation) {
      (animated as any)
        .timing({ latitude: cap.lat, longitude: cap.lng, duration: 3500, useNativeDriver: false })
        .start();
    }
  }, [cap.lat, cap.lng, data.captainLocation, animated]);

  // Keep all three markers in view, above the bottom sheet.
  useEffect(() => {
    const t = setTimeout(
      () =>
        map?.fitToCoordinates([toMap(cap), toMap(pickup.location), toMap(destination.location)], {
          edgePadding: { top: 120, right: 70, bottom: bottomPadding, left: 70 },
          animated: true,
        }),
      300
    );
    return () => clearTimeout(t);
  }, [map, cap, pickup, destination, bottomPadding]);

  // Custom marker views need a moment to draw, then stop tracking changes for performance.
  const [track, setTrack] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setTrack(false), 900);
    return () => clearTimeout(t);
  }, []);

  // Lines. The leg the captain is on is solid orange; the leg still ahead is dashed grey.
  // If the backend sent no path for a leg, draw a straight line so the client still sees the link.
  const headingToPickup = data.status === 'HEADING_TO_PICKUP';
  const onTrip = data.status === 'IN_PROGRESS';
  const legToPickup = data.routeToPickup.length > 1 ? data.routeToPickup : [cap, pickup.location];
  const legToDestination =
    data.routeToDestination.length > 1
      ? data.routeToDestination
      : [pickup.location, destination.location];
  const copy = serviceCopy[data.serviceType];

  return (
    <MapView
      ref={setMap}
      provider={PROVIDER_GOOGLE}
      customMapStyle={BRAND_MAP_STYLE}
      style={{ flex: 1 }}
      initialRegion={{ ...toMap(cap), latitudeDelta: 0.02, longitudeDelta: 0.02 }}
      toolbarEnabled={false}
      rotateEnabled={false}>
      {/* Pickup to destination: dashed while still ahead, solid once the captain is on it */}
      {['HEADING_TO_PICKUP', 'AT_PICKUP', 'IN_PROGRESS'].includes(data.status) ? (
        <Polyline
          coordinates={legToDestination.map(toMap)}
          strokeColor={onTrip ? BRAND.primary : '#9AA3AE'}
          strokeWidth={onTrip ? 5 : 4}
          lineDashPattern={onTrip ? undefined : [10, 8]}
          lineCap="round"
        />
      ) : null}
      {/* Captain to pickup */}
      {headingToPickup ? (
        <Polyline
          coordinates={legToPickup.map(toMap)}
          strokeColor={BRAND.primary}
          strokeWidth={5}
          lineCap="round"
        />
      ) : null}

      <Marker
        coordinate={toMap(pickup.location)}
        anchor={BADGE_ANCHOR}
        tracksViewChanges={track}
        zIndex={2}>
        <MapBadge icon={copy.pickup.icon} bg={BRAND.primary} label={copy.pickup.label} />
      </Marker>

      <Marker
        coordinate={toMap(destination.location)}
        anchor={BADGE_ANCHOR}
        tracksViewChanges={track}
        zIndex={2}>
        <MapBadge
          icon={copy.destination.icon}
          bg={BRAND.dark}
          label={copy.destination.label}
          square
        />
      </Marker>

      {data.captainLocation ? (
        <Marker.Animated
          coordinate={animated as any}
          anchor={BADGE_ANCHOR}
          tracksViewChanges={track}
          zIndex={3}>
          <MapBadge icon="car" bg={BRAND.teal} label="الكابتن" />
        </Marker.Animated>
      ) : null}
    </MapView>
  );
}

// ---------- Progress steps ----------

export function Steps({
  serviceType,
  status,
}: {
  serviceType: ServiceType;
  status: TrackingSnapshot['status'];
}) {
  const current = stepIndex[status];
  const labels = serviceCopy[serviceType].steps;
  return (
    <View className="mt-4">
      <View className="flex-row-reverse items-center gap-1">
        {labels.map((_, i) => (
          <View
            key={i}
            className="h-1 flex-1 rounded-full"
            style={{ backgroundColor: i <= current ? BRAND.teal : BRAND.line }}
          />
        ))}
      </View>
      <View className="mt-2 flex-row-reverse gap-1">
        {labels.map((l, i) => (
          <ThemedText
            key={l}
            color={i === current ? BRAND.text : BRAND.muted}
            className={`flex-1 text-center text-[11px] ${i === current ? 'font-bold' : ''}`}
            numberOfLines={1}>
            {l}
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

// ---------- Captain ----------

function RoundButton({
  icon,
  label,
  onPress,
}: {
  icon: 'call' | 'chatbubble-ellipses';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full active:opacity-70"
      style={{ borderWidth: 1, borderColor: BRAND.line }}>
      <Ionicons name={icon} size={20} color={BRAND.text} />
    </Pressable>
  );
}

export function CaptainRow({
  captain,
  onChat,
}: {
  captain: TrackingSnapshot['captain'];
  onChat: () => void;
}) {
  const call = () => {
    if (captain.phone) Linking.openURL(`tel:${captain.phone}`);
  };
  return (
    <View
      className="mt-4 flex-row-reverse items-center gap-3 py-4"
      style={{ borderTopWidth: 1, borderTopColor: BRAND.line }}>
      <View
        className="h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: BRAND.primarySoft }}>
        <ThemedText color={BRAND.primary} className="text-lg font-bold">
          {captain.name.charAt(0)}
        </ThemedText>
      </View>
      <View className="flex-1">
        <View className="flex-row-reverse items-center gap-2">
          <ThemedText className="text-right text-base font-bold">{captain.name}</ThemedText>
          {captain.rating != null ? (
            <View className="flex-row-reverse items-center gap-1">
              <Ionicons name="star" size={12} color={BRAND.primary} />
              <ThemedText className="text-xs font-bold">{formatRating(captain.rating)}</ThemedText>
            </View>
          ) : null}
        </View>
        <ThemedText color={BRAND.muted} className="text-right text-[13px]">
          {captain.vehicle.description}
        </ThemedText>
        <View
          className="mt-1 self-end rounded-md px-2 py-[1px]"
          style={{ borderWidth: 1.5, borderColor: BRAND.dark }}>
          <ThemedText className="text-xs font-bold">{captain.vehicle.plate}</ThemedText>
        </View>
      </View>
      <RoundButton icon="chatbubble-ellipses" label="رسالة للكابتن" onPress={onChat} />
      {captain.phone ? <RoundButton icon="call" label="اتصال بالكابتن" onPress={call} /> : null}
    </View>
  );
}

// ---------- ETA header ----------

export function EtaHeader({
  statusText,
  etaSeconds,
  stale,
}: {
  statusText: string;
  etaSeconds: number | null;
  stale: boolean;
}) {
  return (
    <View className="flex-row-reverse items-center justify-between gap-3">
      <View className="flex-1">
        <ThemedText className="text-right text-xl font-bold">{statusText}</ThemedText>
        {stale ? (
          <ThemedText color="#B8432A" className="mt-1 text-right text-xs">
            بنحاول نحدّث موقع الكابتن...
          </ThemedText>
        ) : null}
      </View>
      {etaSeconds != null && etaSeconds > 0 ? (
        <View
          className="items-center rounded-xl px-3 py-2"
          style={{ backgroundColor: BRAND.surface }}>
          <ThemedText className="text-xl font-bold">
            {num.format(Math.ceil(etaSeconds / 60))}
          </ThemedText>
          <ThemedText color={BRAND.muted} className="text-[11px]">
            دقيقة
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

// A code the customer shows or shares. For a ride it is the trip PIN; for a parcel it is the handover code.
export function CodeCard({
  label,
  hint,
  code,
  shareText,
}: {
  label: string;
  hint: string;
  code: string;
  shareText: string | null;
}) {
  return (
    <View className="mt-4 rounded-xl px-4 py-3" style={{ backgroundColor: BRAND.surface }}>
      <View className="flex-row-reverse items-center justify-between gap-3">
        <View className="flex-1">
          <ThemedText className="text-right text-[14px] font-bold">{label}</ThemedText>
          <ThemedText color={BRAND.muted} className="text-right text-xs">
            {hint}
          </ThemedText>
        </View>
        <View className="flex-row-reverse gap-1">
          {code.split('').map((d, i) => (
            <View
              key={i}
              className="h-9 w-8 items-center justify-center rounded-md"
              style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: BRAND.line }}>
              <ThemedText className="text-lg font-bold">{num.format(Number(d))}</ThemedText>
            </View>
          ))}
        </View>
      </View>
      {shareText ? (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Share.share({ message: `${shareText} ${num.format(Number(code)).replace(/٬/g, '')}` })
          }
          className="mt-3 h-10 flex-row-reverse items-center justify-center gap-2 rounded-lg active:opacity-70"
          style={{ borderWidth: 1, borderColor: BRAND.line, backgroundColor: '#FFFFFF' }}>
          <Ionicons name="share-outline" size={16} color={BRAND.text} />
          <ThemedText className="text-[13px] font-bold">شارك الكود مع المستلم</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}
