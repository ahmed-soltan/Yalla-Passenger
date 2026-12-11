// features/restaurant-cart/services/use-restaurant-cart.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  addCartItem,
  clearCart,
  getCart,
  getCartQuote,
  postMenuOrder,
  removeCartItem,
  updateCartItem,
} from '@/entities/restaurant-cart/api/restaurant-cart-api';
import type {
  Cart,
  CreateMenuOrderInput,
  LatLng,
} from '@/entities/restaurant-cart/model/restaurant-cart-types';
import { useIdempotencyKey } from '@/shared/hooks/use-idempotency-key';

const round = (n: number) => Math.round(n * 1000) / 1000;

export const cartKey = (restaurantId: string) => ['restaurant', 'cart', restaurantId] as const;
const quoteKey = (restaurantId: string) => ['restaurant', 'cart-quote', restaurantId] as const;

export function useRestaurantCart(restaurantId: string) {
  return useQuery({
    queryKey: cartKey(restaurantId),
    queryFn: () => getCart(restaurantId),
    enabled: restaurantId.length > 0,
    staleTime: 15_000,
  });
}

/** Every cart call returns the whole cart, so we write it straight into the cache. */
function useCartWriter(restaurantId: string) {
  const client = useQueryClient();
  return (cart: Cart | null) => {
    client.setQueryData(cartKey(restaurantId), cart);
    client.invalidateQueries({ queryKey: quoteKey(restaurantId) });
  };
}

export function useAddCartItem(restaurantId: string) {
  const write = useCartWriter(restaurantId);
  return useMutation({
    mutationFn: (p: {
      menuItemId: string;
      menuOptionIds?: string[];
      quantity: number;
      notes?: string;
    }) => addCartItem({ restaurantId, ...p }),
    onSuccess: write,
  });
}

export function useUpdateCartItem(restaurantId: string) {
  const write = useCartWriter(restaurantId);
  return useMutation({
    mutationFn: (p: {
      cartItemId: string;
      quantity?: number;
      notes?: string;
      menuOptionIds?: string[];
    }) => updateCartItem({ restaurantId, ...p }),
    onSuccess: write,
  });
}

export function useRemoveCartItem(restaurantId: string) {
  const write = useCartWriter(restaurantId);
  return useMutation({
    mutationFn: (cartItemId: string) => removeCartItem({ restaurantId, cartItemId }),
    onSuccess: write,
  });
}

export function useClearCart(restaurantId: string) {
  const write = useCartWriter(restaurantId);
  return useMutation({ mutationFn: () => clearCart(restaurantId), onSuccess: () => write(null) });
}

export function useCartQuote(
  restaurantId: string,
  destination: LatLng | null,
  cartVersion?: string
) {
  return useQuery({
    queryKey: [
      ...quoteKey(restaurantId),
      destination && round(destination.lat),
      destination && round(destination.lng),
      cartVersion,
    ],
    queryFn: () => getCartQuote(restaurantId, destination as LatLng),
    enabled: !!destination && !!cartVersion,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useCreateMenuOrder(restaurantId: string) {
  const client = useQueryClient();
  const idempotency = useIdempotencyKey<CreateMenuOrderInput>();

  return useMutation({
    mutationFn: (input: CreateMenuOrderInput) =>
      postMenuOrder(input, idempotency.forPayload(input)),
    onSuccess: () => {
      idempotency.clear();
      client.setQueryData(cartKey(restaurantId), null);
      client.invalidateQueries({ queryKey: quoteKey(restaurantId) });
    },
  });
}
