// features/restaurant-menu/ui/restaurant-menu-page.tsx
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/features/account/ui/account-components';
import { StatePanel } from '@/features/stores/ui/stores-components';
import type {
  MenuCategory,
  MenuItem,
} from '@/entities/restaurant-menu/model/restaurant-menu-types';
import type { CartLine } from '@/entities/restaurant-cart/model/restaurant-cart-types';
import {
  useAddCartItem,
  useRemoveCartItem,
  useRestaurantCart,
  useUpdateCartItem,
} from '@/features/restaurant-cart/services/use-restaurant-cart';
import { BRAND } from '@/shared/config/theme';
import { useRestaurantMenu } from '../services/use-restaurant-menu';
import {
  CartBar,
  CategoryChips,
  ItemSheet,
  MenuItemRow,
  OffersStrip,
} from './restaurant-menu-components';

const route = (path: string) => path as never;
const DANGER = '#B8432A';

type Row =
  | { type: 'header'; key: string; category: MenuCategory }
  | { type: 'item'; key: string; item: MenuItem };

/** The restaurant's menu: categories, items, quick add, item sheet and the cart bar. */
export function RestaurantMenuPage({
  restaurantId,
  name,
}: {
  restaurantId: string;
  name?: string;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const menu = useRestaurantMenu(restaurantId);
  const cart = useRestaurantCart(restaurantId);
  const add = useAddCartItem(restaurantId);
  const update = useUpdateCartItem(restaurantId);
  const remove = useRemoveCartItem(restaurantId);

  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [sheetItem, setSheetItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = add.isPending || update.isPending || remove.isPending;
  const lines = useMemo(() => cart.data?.items ?? [], [cart.data]);
  const linesByItem = useMemo(() => {
    const grouped = new Map<string, CartLine[]>();
    for (const line of lines) {
      grouped.set(line.menuItemId, [...(grouped.get(line.menuItemId) ?? []), line]);
    }
    return grouped;
  }, [lines]);
  const lineByItem = useMemo(
    () =>
      new Map(
        lines.filter((line) => line.options.length === 0).map((line) => [line.menuItemId, line])
      ),
    [lines]
  );
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const category of menu.data?.categories ?? []) {
      if (categoryId && category.id !== categoryId) continue;
      out.push({ type: 'header', key: `h-${category.id}`, category });
      for (const item of category.items) out.push({ type: 'item', key: item.id, item });
    }
    return out;
  }, [menu.data, categoryId]);

  const fail = useCallback((e: unknown) => {
    const code = (e as { code?: string } | undefined)?.code;
    setError(
      code === 'ITEM_UNAVAILABLE'
        ? 'الصنف ده مش متاح دلوقتي.'
        : 'حصلت مشكلة. اتأكد من النت وجرّب تاني.'
    );
  }, []);

  const quickAdd = (item: MenuItem) => {
    setError(null);
    add.mutate({ menuItemId: item.id, quantity: 1 }, { onError: fail });
  };

  const changeQuantity = (item: MenuItem, next: number) => {
    setError(null);
    const line = lineByItem.get(item.id);
    if (!line) return;
    if (next <= 0) remove.mutate(line.id, { onError: fail });
    else update.mutate({ cartItemId: line.id, quantity: next }, { onError: fail });
  };

  const confirmSheet = (quantity: number, notes: string, menuOptionIds: string[]) => {
    if (!sheetItem) return;
    setError(null);
    const itemLines = linesByItem.get(sheetItem.id) ?? [];
    const line =
      sheetItem.optionGroups.length === 0
        ? lineByItem.get(sheetItem.id)
        : itemLines.length === 1
          ? itemLines[0]
          : undefined;
    const done = { onSuccess: () => setSheetItem(null), onError: fail };
    if (line)
      update.mutate(
        {
          cartItemId: line.id,
          quantity,
          notes,
          ...(sheetItem.optionGroups.length > 0 ? { menuOptionIds } : {}),
        },
        done
      );
    else
      add.mutate(
        {
          menuItemId: sheetItem.id,
          menuOptionIds: menuOptionIds.length ? menuOptionIds : undefined,
          quantity,
          notes: notes || undefined,
        },
        done
      );
  };
  const sheetLines = sheetItem ? (linesByItem.get(sheetItem.id) ?? []) : [];
  const sheetLine = sheetItem
    ? sheetItem.optionGroups.length === 0
      ? lineByItem.get(sheetItem.id)
      : sheetLines.length === 1
        ? sheetLines[0]
        : undefined
    : undefined;

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(route('/(app)/(tabs)'));
  const openCart = () =>
    router.push(
      route(`/(app)/restaurants/${restaurantId}/cart?name=${encodeURIComponent(name ?? '')}`)
    );

  const header = (
    <View className="pb-2">
      <View className="px-5 pb-3" style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-row-reverse items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            onPress={goBack}
            hitSlop={8}
            className="h-[44px] w-[44px] items-center justify-center rounded-full"
            style={{ backgroundColor: BRAND.surface }}>
            <Ionicons name="chevron-forward" size={22} color={BRAND.text} />
          </Pressable>
          <ThemedText className="flex-1 text-right text-lg font-bold" numberOfLines={1}>
            {name || 'المنيو'}
          </ThemedText>
        </View>
      </View>
      {menu.data ? (
        <>
          <View className="items-end justify-end">
            <CategoryChips
              categories={menu.data.categories}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />
          </View>
          {categoryId === null ? <OffersStrip offers={menu.data.offers} /> : null}
        </>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: BRAND.background }}>
      {menu.isPending ? (
        <View className="flex-1 items-center justify-center" accessibilityLabel="جاري تحميل المنيو">
          <ActivityIndicator color={BRAND.primary} />
        </View>
      ) : menu.isError || !menu.data ? (
        <View className="flex-1" style={{ paddingTop: insets.top + 16 }}>
          <StatePanel
            icon="cloud-offline-outline"
            title="تعذر تحميل المنيو"
            message="تأكد من الاتصال بالإنترنت وحاول مرة أخرى."
            actionLabel="إعادة المحاولة"
            onAction={() => menu.refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.key}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: row }) =>
            row.type === 'header' ? (
              <ThemedText className="mx-5 mt-4 text-right text-[17px] font-bold">
                {row.category.name}
              </ThemedText>
            ) : (
              <MenuItemRow
                item={row.item}
                quantity={(linesByItem.get(row.item.id) ?? []).reduce(
                  (sum, line) => sum + line.quantity,
                  0
                )}
                busy={busy}
                onOpen={setSheetItem}
                onAdd={quickAdd}
                onChangeQuantity={changeQuantity}
              />
            )
          }
          ListEmptyComponent={
            <ThemedText color={BRAND.muted} className="mt-10 text-center text-[14px]">
              مفيش أصناف في القسم ده.
            </ThemedText>
          }
        />
      )}

      {error ? (
        <ThemedText
          color={DANGER}
          className="px-5 pb-2 text-right text-xs"
          accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}

      {cart.data && itemCount > 0 ? (
        <CartBar
          itemCount={itemCount}
          itemsTotalPiastres={cart.data.itemsTotalPiastres}
          onPress={openCart}
        />
      ) : null}

      <ItemSheet
        visible={sheetItem !== null}
        item={sheetItem}
        mode={sheetLine ? 'edit' : 'add'}
        initialQuantity={sheetLine?.quantity ?? 1}
        initialNotes={sheetLine?.notes ?? ''}
        initialMenuOptionIds={sheetLine?.options.map((option) => option.menuOptionId) ?? undefined}
        busy={busy}
        onClose={() => setSheetItem(null)}
        onConfirm={confirmSheet}
      />
    </View>
  );
}
