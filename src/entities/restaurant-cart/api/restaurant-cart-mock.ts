import type {
  AppliedOffer,
  Cart,
  CartLine,
  CartLineOption,
  CartQuote,
  CreateMenuOrderInput,
} from '../model/restaurant-cart-types';
import { MOCK_MENU } from '@/entities/restaurant-menu/api/restaurant-menu-mock';

const carts = new Map<string, Cart>();
let nextCartId = 1;
let nextLineId = 1;
let nextOrderId = 1;

const deliveryFeePiastres = 2500;

function mockError(code: string, message: string): Error & { code: string } {
  return Object.assign(new Error(message), { code });
}

function menuItem(menuItemId: string) {
  return MOCK_MENU.categories
    .flatMap((category) => category.items)
    .find((item) => item.id === menuItemId);
}

function selectedOptions(menuItemId: string, optionIds: string[]): CartLineOption[] {
  const item = menuItem(menuItemId);
  if (!item) throw mockError('ITEM_NOT_FOUND', 'Menu item not found');
  if (new Set(optionIds).size !== optionIds.length) {
    throw mockError('INVALID_MENU_OPTIONS', 'Menu option IDs must be unique');
  }

  const selected = new Set(optionIds);
  const options: CartLineOption[] = [];
  for (const group of item.optionGroups) {
    const groupOptions = group.options.filter((option) => selected.has(option.id));
    const minSelect = group.isRequired ? Math.max(1, group.minSelect) : group.minSelect;
    if (groupOptions.length < minSelect || groupOptions.length > group.maxSelect) {
      throw mockError('INVALID_MENU_OPTIONS', 'Menu option selection is invalid');
    }
    if (group.selectionType === 'SINGLE' && groupOptions.length > 1) {
      throw mockError('INVALID_MENU_OPTIONS', 'Only one option may be selected');
    }
    if (groupOptions.some((option) => !option.isAvailable)) {
      throw mockError('ITEM_UNAVAILABLE', 'A selected menu option is unavailable');
    }
    options.push(
      ...groupOptions.map((option) => ({
        menuOptionId: option.id,
        groupName: group.name,
        name: option.name,
        priceDeltaPiastres: option.priceDeltaPiastres,
      }))
    );
    for (const optionId of selected) {
      if (!group.options.some((option) => option.id === optionId)) continue;
      selected.delete(optionId);
    }
  }
  if (selected.size > 0) {
    throw mockError('INVALID_MENU_OPTIONS', 'Menu options must belong to this item');
  }
  return options;
}

function sameOptions(left: CartLineOption[], right: CartLineOption[]): boolean {
  const leftIds = left.map((option) => option.menuOptionId).sort();
  const rightIds = right.map((option) => option.menuOptionId).sort();
  return leftIds.length === rightIds.length && leftIds.every((id, index) => id === rightIds[index]);
}

function lineDiscount(itemId: string, subtotal: number): number {
  return itemId === 'mock-item-classic-burger' ? Math.round(subtotal * 0.1) : 0;
}

function makeLine(
  menuItemId: string,
  quantity: number,
  notes: string | null,
  menuOptionIds: string[],
  id = `mock-cart-item-${nextLineId++}`
): CartLine {
  const item = menuItem(menuItemId);
  if (!item) throw mockError('ITEM_NOT_FOUND', 'Menu item not found');
  const options = selectedOptions(menuItemId, menuOptionIds);
  const unitPricePiastres =
    item.pricePiastres + options.reduce((sum, option) => sum + option.priceDeltaPiastres, 0);
  const lineSubtotalPiastres = unitPricePiastres * quantity;
  const lineDiscountPiastres = lineDiscount(menuItemId, lineSubtotalPiastres);
  return {
    id,
    menuItemId,
    name: item.name,
    imageUrl: item.imageUrl,
    options,
    quantity,
    notes,
    unitPricePiastres,
    lineSubtotalPiastres,
    lineDiscountPiastres,
    lineTotalPiastres: lineSubtotalPiastres - lineDiscountPiastres,
    issue: item.isAvailable ? null : 'ITEM_UNAVAILABLE',
  };
}

function offersFor(lines: CartLine[]): AppliedOffer[] {
  const discountPiastres = lines
    .filter((line) => line.menuItemId === 'mock-item-classic-burger')
    .reduce((sum, line) => sum + line.lineDiscountPiastres, 0);
  return discountPiastres > 0
    ? [{ offerId: 'mock-offer-burger', name: 'خصم ١٠٪ على البرجر الكلاسيك', discountPiastres }]
    : [];
}

function saveCart(restaurantId: string, items: CartLine[]): Cart | null {
  if (items.length === 0) {
    carts.delete(restaurantId);
    return null;
  }
  const itemsSubtotalPiastres = items.reduce((sum, item) => sum + item.lineSubtotalPiastres, 0);
  const discountTotalPiastres = items.reduce((sum, item) => sum + item.lineDiscountPiastres, 0);
  const cart: Cart = {
    id: carts.get(restaurantId)?.id ?? `mock-cart-${nextCartId++}`,
    restaurantId,
    items,
    appliedOffers: offersFor(items),
    itemsSubtotalPiastres,
    discountTotalPiastres,
    itemsTotalPiastres: itemsSubtotalPiastres - discountTotalPiastres,
    canCheckout: items.every((item) => item.issue === null),
    updatedAt: new Date().toISOString(),
  };
  carts.set(restaurantId, cart);
  return cart;
}

export function mockGetCart(restaurantId: string): Cart | null {
  return carts.get(restaurantId) ?? null;
}

export function mockAddItem(params: {
  restaurantId: string;
  menuItemId: string;
  menuOptionIds?: string[];
  quantity: number;
  notes?: string;
}): Cart | null {
  if (!Number.isInteger(params.quantity) || params.quantity < 1 || params.quantity > 20) {
    throw mockError('INVALID_QUANTITY', 'Quantity must be between 1 and 20');
  }
  const item = menuItem(params.menuItemId);
  if (!item) throw mockError('ITEM_NOT_FOUND', 'Menu item not found');
  if (!item.isAvailable) throw mockError('ITEM_UNAVAILABLE', 'Menu item is unavailable');
  const options = selectedOptions(params.menuItemId, params.menuOptionIds ?? []);

  const existing = carts.get(params.restaurantId);
  const currentLine = existing?.items.find(
    (line) => line.menuItemId === params.menuItemId && sameOptions(line.options, options)
  );
  const quantity = (currentLine?.quantity ?? 0) + params.quantity;
  if (quantity > 20) throw mockError('INVALID_QUANTITY', 'Quantity cannot exceed 20');
  const updated = makeLine(
    params.menuItemId,
    quantity,
    params.notes !== undefined ? params.notes : (currentLine?.notes ?? null),
    options.map((option) => option.menuOptionId),
    currentLine?.id
  );
  const items = existing
    ? currentLine
      ? existing.items.map((line) => (line.id === currentLine.id ? updated : line))
      : [...existing.items, updated]
    : [updated];
  return saveCart(params.restaurantId, items);
}

export function mockUpdateItem(params: {
  restaurantId: string;
  cartItemId: string;
  quantity?: number;
  notes?: string;
  menuOptionIds?: string[];
}): Cart | null {
  const current = carts.get(params.restaurantId);
  if (!current) throw mockError('CART_EMPTY', 'Cart is empty');
  const line = current.items.find((item) => item.id === params.cartItemId);
  if (!line) throw mockError('ITEM_NOT_FOUND', 'Cart item not found');
  if (
    params.quantity !== undefined &&
    (!Number.isInteger(params.quantity) || params.quantity < 1 || params.quantity > 20)
  ) {
    throw mockError('INVALID_QUANTITY', 'Quantity must be between 1 and 20');
  }
  const updated = makeLine(
    line.menuItemId,
    params.quantity ?? line.quantity,
    params.notes !== undefined ? params.notes : line.notes,
    params.menuOptionIds ?? line.options.map((option) => option.menuOptionId),
    line.id
  );
  return saveCart(
    params.restaurantId,
    current.items.map((item) => (item.id === line.id ? updated : item))
  );
}

export function mockRemoveItem(params: { restaurantId: string; cartItemId: string }): Cart | null {
  const current = carts.get(params.restaurantId);
  if (!current) return null;
  return saveCart(
    params.restaurantId,
    current.items.filter((item) => item.id !== params.cartItemId)
  );
}

export function mockClear(restaurantId: string): void {
  carts.delete(restaurantId);
}

export function mockQuote(restaurantId: string): CartQuote {
  const cart = carts.get(restaurantId);
  if (!cart) throw mockError('CART_EMPTY', 'Cart is empty');
  return {
    itemsSubtotalPiastres: cart.itemsSubtotalPiastres,
    discountTotalPiastres: cart.discountTotalPiastres,
    itemsTotalPiastres: cart.itemsTotalPiastres,
    deliveryFeePiastres,
    freeDelivery: false,
    totalPiastres: cart.itemsTotalPiastres + deliveryFeePiastres,
    etaMin: 25,
    etaMax: 35,
    distanceMeters: 2100,
    canCheckout: cart.canCheckout,
  };
}

export function mockPlaceOrder(input: CreateMenuOrderInput): { orderId: string } {
  const cart = carts.get(input.restaurantId);
  if (!cart) throw mockError('CART_EMPTY', 'Cart is empty');
  if (!cart.canCheckout) throw mockError('CART_HAS_ISSUES', 'Cart contains unavailable items');
  const quote = mockQuote(input.restaurantId);
  if (input.expectedTotalPiastres !== quote.totalPiastres) {
    throw Object.assign(mockError('PRICE_CHANGED', 'The cart total has changed'), { quote });
  }
  carts.delete(input.restaurantId);
  return { orderId: `mock-order-${nextOrderId++}` };
}
