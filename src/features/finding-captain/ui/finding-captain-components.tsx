// features/finding-captain/ui/finding-captain-components.tsx
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { type IconName } from '@/features/home/constants/home-data';
import { BRAND } from '@/shared/config/theme';
import { ThemedText } from '@/features/account/ui/account-components';

const two = new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2, useGrouping: false });
const num = new Intl.NumberFormat('ar-EG');

export const formatMoney = (piasters: number) => `${num.format(piasters / 100)} ج.م`;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
  }, []);
  return reduce;
}

// ---------- Pulse rings over the pickup point ----------

function Ring({ delay, reduce }: { delay: number; reduce: boolean }) {
  const [v] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce) return;
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(v, {
          toValue: 1,
          duration: 2600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      ),
    ]);
    anim.start();
    return () => anim.stop();
  }, [delay, reduce, v]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: BRAND.primary,
        opacity: reduce ? 0.12 : v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
        transform: [
          { scale: reduce ? 0.6 : v.interpolate({ inputRange: [0, 1], outputRange: [0.15, 1] }) },
        ],
      }}
    />
  );
}

export function PulseRings({ topPercent }: { topPercent: number }) {
  const reduce = useReduceMotion();
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: `${topPercent}%`,
        height: 0,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {[0, 870, 1740].map((d) => (
        <Ring key={d} delay={d} reduce={reduce} />
      ))}
    </View>
  );
}

// ---------- Indeterminate progress bar ----------

export function SearchBar() {
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce || !w) return;
    const loop = Animated.loop(
      Animated.timing(x, {
        toValue: 1,
        duration: 1400,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, w, x]);

  return (
    <View
      className="h-1 overflow-hidden rounded-full"
      style={{ backgroundColor: BRAND.line }}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Animated.View
        style={{
          width: w * 0.35,
          height: 4,
          borderRadius: 2,
          backgroundColor: BRAND.primary,
          transform: [
            {
              translateX: reduce
                ? w * 0.3
                : x.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.35, w] }),
            },
          ],
        }}
      />
    </View>
  );
}

// ---------- Elapsed time ----------

export function useElapsed(startIso: string | undefined) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!startIso) return;
    const tick = () =>
      setSec(Math.max(0, Math.floor((Date.now() - new Date(startIso).getTime()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [startIso]);
  return `${two.format(Math.floor(sec / 60))}:${two.format(sec % 60)}`;
}

// ---------- Order summary (pickup, destination, price) ----------

export function Summary({
  pickup,
  destination,
  amount,
  amountLabel,
}: {
  pickup: string;
  destination: string;
  amount: number;
  amountLabel: string;
}) {
  return (
    <View className="py-4" style={{ borderTopWidth: 1, borderTopColor: BRAND.line }}>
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
          <ThemedText className="pb-3 text-right text-[15px] font-bold" numberOfLines={1}>
            {pickup}
          </ThemedText>
          <ThemedText className="text-right text-[15px] font-bold" numberOfLines={1}>
            {destination}
          </ThemedText>
        </View>
      </View>
      <View
        className="mt-4 flex-row-reverse items-center justify-between rounded-xl px-4 py-3"
        style={{ backgroundColor: BRAND.surface }}>
        <ThemedText color={BRAND.muted} className="text-[13px]">
          {amountLabel}
        </ThemedText>
        <ThemedText className="text-[15px] font-bold">{formatMoney(amount)}</ThemedText>
      </View>
    </View>
  );
}

// ---------- Buttons and panels ----------

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-[50px] items-center justify-center rounded-xl active:opacity-80"
      style={{ backgroundColor: disabled ? BRAND.line : BRAND.primary }}>
      <ThemedText color={disabled ? BRAND.muted : BRAND.onPrimary} className="text-base font-bold">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function OutlineButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-[48px] items-center justify-center rounded-xl active:opacity-70"
      style={{ borderWidth: 1, borderColor: BRAND.line, opacity: disabled ? 0.5 : 1 }}>
      <ThemedText className="text-[15px] font-bold">{label}</ThemedText>
    </Pressable>
  );
}

export function Notice({
  icon,
  color,
  title,
  message,
}: {
  icon: IconName;
  color: string;
  title: string;
  message: string;
}) {
  return (
    <View className="items-center pb-4 pt-2">
      <View
        className="h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: `${color}22` }}>
        <Ionicons name={icon} size={30} color={color} />
      </View>
      <ThemedText className="mt-3 text-center text-xl font-bold">{title}</ThemedText>
      <ThemedText color={BRAND.muted} className="mt-1 text-center text-sm">
        {message}
      </ThemedText>
    </View>
  );
}
