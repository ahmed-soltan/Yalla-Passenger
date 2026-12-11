// features/restaurant-menu/ui/restaurant-menu-components.tsx
import { useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import type {
  DiscountKind,
  MenuCategory,
  MenuItem,
  MenuOffer,
} from '@/entities/restaurant-menu/model/restaurant-menu-types';
import { BRAND } from '@/shared/config/theme';

const DANGER = '#B8432A';
const num = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });

/** Display only: the backend sends piastres. */
export const formatPiastres = (piastres: number) => `${num.format(piastres / 100)} ج.م`;
export const formatCount = (n: number) => num.format(n);

// ---------- Quantity stepper ----------

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 20,
  disabled = false,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}) {
  const btn = 'h-[36px] w-[36px] items-center justify-center rounded-full';
  return (
    <View
      className="flex-row-reverse items-center rounded-full px-1"
      style={{ borderWidth: 1, borderColor: BRAND.line, opacity: disabled ? 0.5 : 1 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="زوّد الكمية"
        disabled={disabled || value >= max}
        onPress={() => onChange(value + 1)}
        hitSlop={4}
        className={btn}
        style={{ backgroundColor: BRAND.surface, opacity: value >= max ? 0.4 : 1 }}>
        <Ionicons name="add" size={20} color={BRAND.text} />
      </Pressable>
      <ThemedText
        className="min-w-[32px] text-center text-[15px] font-bold"
        accessibilityLabel={`الكمية ${value}`}>
        {formatCount(value)}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value <= 1 && min === 0 ? 'شيل الصنف' : 'قلّل الكمية'}
        disabled={disabled || value <= min}
        onPress={() => onChange(value - 1)}
        hitSlop={4}
        className={btn}
        style={{ backgroundColor: BRAND.surface, opacity: value <= min ? 0.4 : 1 }}>
        <Ionicons
          name={value <= 1 && min === 0 ? 'trash-outline' : 'remove'}
          size={18}
          color={BRAND.text}
        />
      </Pressable>
    </View>
  );
}

// ---------- Entry button for the restaurant details page ----------

export function MenuEntryButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="شوف المنيو"
      onPress={onPress}
      className="h-[52px] flex-row-reverse items-center justify-center gap-2 rounded-xl active:opacity-80"
      style={{ backgroundColor: BRAND.primary }}>
      <Ionicons name="restaurant-outline" size={20} color={BRAND.onPrimary} />
      <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
        شوف المنيو
      </ThemedText>
    </Pressable>
  );
}

// ---------- Offers ----------

export function OffersStrip({ offers }: { offers: MenuOffer[] }) {
  if (offers.length === 0) return null;
  return (
    <View className="mx-5 mt-3 gap-2">
      {offers.slice(0, 3).map((offer) => (
        <View
          key={offer.id}
          accessible
          accessibilityLabel={`عرض: ${offer.name}${offer.description ? `. ${offer.description}` : ''}`}
          className="flex-row-reverse items-center gap-3 rounded-xl px-4 py-3"
          style={{ backgroundColor: BRAND.surface }}>
          <Ionicons name="pricetag-outline" size={20} color={BRAND.primary} />
          <View className="flex-1">
            <ThemedText className="text-right text-[14px] font-bold">{offer.name}</ThemedText>
            {offer.description ? (
              <ThemedText color={BRAND.muted} className="text-right text-xs">
                {offer.description}
              </ThemedText>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

// ---------- Category chips ----------

export function CategoryChips({
  categories,
  selectedId,
  onSelect,
}: {
  categories: MenuCategory[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const ref = useRef<ScrollView>(null);
  const chips: { id: string | null; name: string }[] = [
    { id: null, name: 'الكل' },
    ...categories.map((c) => ({ id: c.id, name: c.name })),
  ];
  return (
    <View className="items-start justify-start">
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        // The app lays rows out right to left by hand, so start at the right edge.
        onContentSizeChange={() => ref.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{
          flexDirection: 'row-reverse',
          gap: 8,
          paddingHorizontal: 20,
          justifyContent: 'center',
        }}
        style={{ flexGrow: 0, width: '100%' }}>
        {chips.map((chip) => {
          const selected = chip.id === selectedId;
          return (
            <Pressable
              key={chip.id ?? 'all'}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={chip.name}
              onPress={() => onSelect(chip.id)}
              className="h-[40px] items-center justify-center rounded-full px-4"
              style={{ backgroundColor: selected ? BRAND.dark : BRAND.surface }}>
              <ThemedText
                color={selected ? BRAND.onPrimary : BRAND.text}
                className="text-[13px] font-bold">
                {chip.name}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ---------- Menu item row ----------

function discountBadge(kind: DiscountKind, value: number) {
  return kind === 'PERCENTAGE' ? `خصم ${formatCount(value)}٪` : `خصم ${formatPiastres(value)}`;
}

export function MenuItemRow({
  item,
  quantity,
  busy,
  onOpen,
  onAdd,
  onChangeQuantity,
}: {
  item: MenuItem;
  quantity: number;
  busy: boolean;
  onOpen: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
  onChangeQuantity: (item: MenuItem, next: number) => void;
}) {
  const price = item.discount ? item.discount.discountedPricePiastres : item.pricePiastres;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}، ${formatPiastres(price)}${item.isAvailable ? '' : '، مش متاح دلوقتي'}`}
      disabled={!item.isAvailable}
      onPress={() => onOpen(item)}
      className="mx-5 flex-row items-start gap-3 py-4"
      style={{
        borderBottomWidth: 1,
        borderBottomColor: BRAND.line,
        opacity: item.isAvailable ? 1 : 0.55,
      }}>
      <View>
        {item.isAvailable && item.optionGroups.length > 0 ? (
          <View
            className="items-center rounded-full px-3 py-2"
            style={{ backgroundColor: BRAND.surface }}>
            <ThemedText color={BRAND.primary} className="text-[12px] font-bold">
              {quantity > 0 ? `${formatCount(quantity)} · اختار` : 'اختار'}
            </ThemedText>
          </View>
        ) : item.isAvailable ? (
          quantity > 0 ? (
            <QuantityStepper
              value={quantity}
              disabled={busy}
              onChange={(n) => onChangeQuantity(item, n)}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`أضف ${item.name}`}
              disabled={busy}
              onPress={() => onAdd(item)}
              hitSlop={6}
              className="h-[36px] w-[36px] items-center justify-center rounded-full"
              style={{ backgroundColor: BRAND.dark }}>
              <Ionicons name="add" size={20} color={BRAND.onPrimary} />
            </Pressable>
          )
        ) : null}
      </View>
      <View className="flex-1">
        <ThemedText className="text-right text-[15px] font-bold">{item.name}</ThemedText>
        {item.description ? (
          <ThemedText color={BRAND.muted} className="mt-1 text-right text-[13px]" numberOfLines={2}>
            {item.description}
          </ThemedText>
        ) : null}
        {item.isAvailable ? (
          <View className="mt-2 flex-row-reverse flex-wrap items-center gap-2">
            <ThemedText className="text-[15px] font-bold">{formatPiastres(price)}</ThemedText>
            {item.discount ? (
              <>
                <ThemedText color={BRAND.muted} className="text-[13px] line-through">
                  {formatPiastres(item.pricePiastres)}
                </ThemedText>
                <View
                  className="rounded-md px-2 py-[2px]"
                  style={{ backgroundColor: BRAND.surface }}>
                  <ThemedText color={BRAND.primary} className="text-[11px] font-bold">
                    {discountBadge(item.discount.type, item.discount.value)}
                  </ThemedText>
                </View>
              </>
            ) : null}
          </View>
        ) : (
          <ThemedText color={DANGER} className="mt-2 text-right text-[13px] font-bold">
            مش متاح دلوقتي
          </ThemedText>
        )}
      </View>

      <View className="items-end gap-2">
        <View
          className="h-[84px] w-[84px] overflow-hidden rounded-xl"
          style={{ backgroundColor: BRAND.surface }}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Ionicons name="restaurant-outline" size={26} color={BRAND.muted} />
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function minimumSelections(group: MenuItem['optionGroups'][number]) {
  return group.isRequired ? Math.max(1, group.minSelect) : group.minSelect;
}

function defaultOptionIds(item: MenuItem | null): string[] {
  if (!item) return [];
  return item.optionGroups.flatMap((group) =>
    group.options
      .filter((option) => option.isDefault && option.isAvailable)
      .slice(0, group.maxSelect)
      .map((option) => option.id)
  );
}

// ---------- Item sheet: option groups, quantity and a note ----------

export function ItemSheet({
  visible,
  item,
  mode,
  initialQuantity,
  initialNotes,
  initialMenuOptionIds,
  busy,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  item: MenuItem | null;
  mode: 'add' | 'edit';
  initialQuantity: number;
  initialNotes: string;
  initialMenuOptionIds?: string[];
  busy: boolean;
  onClose: () => void;
  onConfirm: (quantity: number, notes: string, menuOptionIds: string[]) => void;
}) {
  const insets = useSafeAreaInsets();
  const [quantity, setQuantity] = useState(initialQuantity);
  const [notes, setNotes] = useState(initialNotes);
  const [menuOptionIds, setMenuOptionIds] = useState<string[]>([]);
  const initialMenuOptionIdsKey = initialMenuOptionIds?.join(',') ?? null;

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line
      setQuantity(Math.max(1, initialQuantity));
      setNotes(initialNotes);
      setMenuOptionIds(
        initialMenuOptionIdsKey === null
          ? defaultOptionIds(item)
          : initialMenuOptionIdsKey
            ? initialMenuOptionIdsKey.split(',')
            : []
      );
    }
  }, [visible, initialQuantity, initialNotes, initialMenuOptionIdsKey, item]);

  if (!item) return null;
  const price = item.discount ? item.discount.discountedPricePiastres : item.pricePiastres;
  const selectionValid = item.optionGroups.every((group) => {
    const count = group.options.filter((option) => menuOptionIds.includes(option.id)).length;
    return count >= minimumSelections(group) && count <= group.maxSelect;
  });
  const toggleOption = (group: MenuItem['optionGroups'][number], optionId: string) => {
    setMenuOptionIds((current) => {
      const currentGroupIds = group.options
        .filter((option) => current.includes(option.id))
        .map((option) => option.id);
      const minSelect = minimumSelections(group);
      if (currentGroupIds.includes(optionId)) {
        if (currentGroupIds.length <= minSelect) return current;
        return current.filter((id) => id !== optionId);
      }
      if (group.selectionType === 'SINGLE') {
        return [...current.filter((id) => !currentGroupIds.includes(id)), optionId];
      }
      if (currentGroupIds.length >= group.maxSelect) return current;
      return [...current, optionId];
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable
          accessibilityLabel="إغلاق"
          onPress={onClose}
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(31,41,51,0.5)' }}
        />
        <View
          className="rounded-t-3xl px-5 pt-5"
          style={{
            backgroundColor: BRAND.background,
            paddingBottom: insets.bottom + 16,
            maxHeight: '90%',
          }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 16 }}>
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl }}
                style={{ width: '100%', height: 150, borderRadius: 16, marginBottom: 12 }}
                resizeMode="cover"
              />
            ) : null}
            <View className="flex-row-reverse items-center justify-between gap-3">
              <ThemedText className="flex-1 text-right text-lg font-bold">{item.name}</ThemedText>
              <ThemedText className="text-[16px] font-bold">{formatPiastres(price)}</ThemedText>
            </View>
            {item.description ? (
              <ThemedText color={BRAND.muted} className="mt-1 text-right text-[13px]">
                {item.description}
              </ThemedText>
            ) : null}

            {item.optionGroups.map((group) => (
              <View key={group.id} className="mt-4">
                <ThemedText className="mb-2 text-right text-[15px] font-bold">
                  {group.name}
                  {minimumSelections(group) > 0 ? ' · مطلوب' : ''}
                </ThemedText>
                <View className="gap-2">
                  {group.options.map((option) => {
                    const selected = menuOptionIds.includes(option.id);
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole={group.selectionType === 'SINGLE' ? 'radio' : 'checkbox'}
                        accessibilityState={{ checked: selected, disabled: !option.isAvailable }}
                        disabled={!option.isAvailable}
                        onPress={() => toggleOption(group, option.id)}
                        className="min-h-[48px] flex-row-reverse items-center justify-between rounded-xl px-3"
                        style={{
                          backgroundColor: BRAND.surface,
                          borderWidth: 1,
                          borderColor: selected ? BRAND.primary : BRAND.line,
                          opacity: option.isAvailable ? 1 : 0.5,
                        }}>
                        <View className="flex-row-reverse items-center gap-2">
                          <Ionicons
                            name={
                              selected
                                ? group.selectionType === 'SINGLE'
                                  ? 'radio-button-on'
                                  : 'checkbox'
                                : group.selectionType === 'SINGLE'
                                  ? 'radio-button-off'
                                  : 'square-outline'
                            }
                            size={20}
                            color={selected ? BRAND.primary : BRAND.muted}
                          />
                          <ThemedText className="text-right text-[13px]">{option.name}</ThemedText>
                        </View>
                        <ThemedText color={BRAND.muted} className="text-[12px]">
                          {option.priceDeltaPiastres > 0
                            ? `+ ${formatPiastres(option.priceDeltaPiastres)}`
                            : option.priceDeltaPiastres < 0
                              ? `- ${formatPiastres(Math.abs(option.priceDeltaPiastres))}`
                              : formatPiastres(0)}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            <ThemedText className="mb-2 mt-4 text-right text-[15px] font-bold">
              ملاحظات للمطعم
            </ThemedText>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="مثلًا: من غير بصل مقلي"
              placeholderTextColor={BRAND.muted}
              multiline
              maxLength={200}
              textAlign="right"
              textAlignVertical="top"
              accessibilityLabel="ملاحظات للمطعم"
              style={{
                minHeight: 64,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: BRAND.line,
                backgroundColor: BRAND.surface,
                padding: 12,
                color: BRAND.text,
                fontSize: 14,
                fontFamily: 'Cairo',
              }}
            />
          </ScrollView>

          <View className="mt-4 flex-row-reverse items-center gap-3">
            <QuantityStepper value={quantity} min={1} onChange={setQuantity} />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy, disabled: busy || !selectionValid }}
              disabled={busy || !selectionValid}
              onPress={() => onConfirm(quantity, notes.trim(), menuOptionIds)}
              className="h-[52px] flex-1 items-center justify-center rounded-xl active:opacity-80"
              style={{
                backgroundColor: BRAND.primary,
                opacity: busy || !selectionValid ? 0.6 : 1,
              }}>
              <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
                {mode === 'add' ? 'أضف للسلة' : 'حدّث الطلب'}
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------- Cart bar ----------

export function CartBar({
  itemCount,
  itemsTotalPiastres,
  onPress,
}: {
  itemCount: number;
  itemsTotalPiastres: number;
  onPress: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="px-5 pt-3"
      style={{
        borderTopWidth: 1,
        borderTopColor: BRAND.line,
        paddingBottom: insets.bottom + 12,
        backgroundColor: BRAND.background,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`عرض السلة، ${formatCount(itemCount)} أصناف، ${formatPiastres(itemsTotalPiastres)}`}
        onPress={onPress}
        className="h-[52px] flex-row-reverse items-center justify-between rounded-xl px-4 active:opacity-80"
        style={{ backgroundColor: BRAND.primary }}>
        <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
          عرض السلة · {formatCount(itemCount)} {itemCount === 1 ? 'صنف' : 'أصناف'}
        </ThemedText>
        <ThemedText color={BRAND.onPrimary} className="text-base font-bold">
          {formatPiastres(itemsTotalPiastres)}
        </ThemedText>
      </Pressable>
    </View>
  );
}
