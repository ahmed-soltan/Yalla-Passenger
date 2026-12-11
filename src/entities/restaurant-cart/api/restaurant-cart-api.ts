// entities/restaurant-cart/api/restaurant-cart-api.ts
import { request } from '@/shared/api/client';
import { USE_MOCK } from '@/entities/restaurant-menu/api/restaurant-menu-api';
import type { Cart, CartQuote, CreateMenuOrderInput, LatLng } from '../model/restaurant-cart-types';
import {
  mockAddItem,
  mockClear,
  mockGetCart,
  mockPlaceOrder,
  mockQuote,
  mockRemoveItem,
  mockUpdateItem,
} from './restaurant-cart-mock';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type CartEnvelope = { cart: Cart | null };

export async function getCart(restaurantId: string): Promise<Cart | null> {
  if (USE_MOCK) {
    await wait(250);
    return mockGetCart(restaurantId);
  }
  const res = await request<CartEnvelope>({
    method: 'GET',
    url: `/restaurants/${restaurantId}/cart`,
  });
  return res.cart;
}

export async function addCartItem(params: {
  restaurantId: string;
  menuItemId: string;
  menuOptionIds?: string[];
  quantity: number;
  notes?: string;
}): Promise<Cart | null> {
  if (USE_MOCK) {
    await wait(250);
    return mockAddItem(params);
  }
  const { restaurantId, ...body } = params;
  const res = await request<CartEnvelope>({
    method: 'POST',
    url: `/restaurants/${restaurantId}/cart/items`,
    data: body,
  });
  return res.cart;
}

export async function updateCartItem(params: {
  restaurantId: string;
  cartItemId: string;
  quantity?: number;
  notes?: string;
  menuOptionIds?: string[];
}): Promise<Cart | null> {
  if (USE_MOCK) {
    await wait(200);
    return mockUpdateItem(params);
  }
  const { cartItemId, quantity, notes, menuOptionIds } = params;
  const res = await request<CartEnvelope>({
    method: 'PATCH',
    url: `/cart-items/${cartItemId}`,
    data: {
      ...(quantity !== undefined ? { quantity } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(menuOptionIds !== undefined ? { menuOptionIds } : {}),
    },
  });
  return res.cart;
}

export async function removeCartItem(params: {
  restaurantId: string;
  cartItemId: string;
}): Promise<Cart | null> {
  if (USE_MOCK) {
    await wait(200);
    return mockRemoveItem(params);
  }
  const res = await request<CartEnvelope>({
    method: 'DELETE',
    url: `/cart-items/${params.cartItemId}`,
  });
  return res.cart;
}

export async function clearCart(restaurantId: string): Promise<void> {
  if (USE_MOCK) {
    await wait(200);
    mockClear(restaurantId);
    return;
  }
  await request<void>({ method: 'DELETE', url: `/restaurants/${restaurantId}/cart` });
}

export async function getCartQuote(restaurantId: string, destination: LatLng): Promise<CartQuote> {
  if (USE_MOCK) {
    await wait(300);
    return mockQuote(restaurantId);
  }
  return request<CartQuote>({
    method: 'GET',
    url: `/restaurants/${restaurantId}/cart/quote`,
    params: { destLat: destination.lat, destLng: destination.lng },
  });
}

/** Menu order. The same key is reused when retrying the same checkout payload. */
export async function postMenuOrder(
  input: CreateMenuOrderInput,
  idempotencyKey: string
): Promise<{ orderId: string }> {
  if (USE_MOCK) {
    await wait(700);
    return mockPlaceOrder(input);
  }
  return request<{ orderId: string }>({
    method: 'POST',
    url: '/orders/store',
    data: {
      serviceType: 'STORE_DELIVERY',
      storeId: input.restaurantId,
      storeCategory: input.storeCategory,
      pickup: input.pickup,
      destination: input.destination,
      customerInstructions: input.customerInstructions,
      expectedTotalPiastres: input.expectedTotalPiastres,
      idempotencyKey,
      payments: [
        { purpose: 'GOODS', method: 'CASH' },
        { purpose: 'SERVICE_FEE', method: 'CASH' },
      ],
    },
  });
}
