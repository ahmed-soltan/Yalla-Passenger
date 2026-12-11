// entities/restaurant-cart/model/restaurant-cart-types.ts
// Cart, quote and checkout shapes of BACKEND_API_CONTRACT.md section 12 (piastres).

export type LatLng = { lat: number; lng: number };

export type CartLineOption = {
  menuOptionId: string;
  groupName: string;
  name: string;
  priceDeltaPiastres: number;
};

export type CartLine = {
  id: string;
  menuItemId: string;
  name: string;
  imageUrl: string | null;
  options: CartLineOption[];
  quantity: number;
  notes: string | null;
  unitPricePiastres: number;
  lineSubtotalPiastres: number;
  /** Item discount and offers on this line, all units. */
  lineDiscountPiastres: number;
  lineTotalPiastres: number;
  issue: 'ITEM_UNAVAILABLE' | null;
};

export type AppliedOffer = { offerId: string; name: string; discountPiastres: number };

export type Cart = {
  id: string;
  restaurantId: string;
  items: CartLine[];
  appliedOffers: AppliedOffer[];
  itemsSubtotalPiastres: number;
  discountTotalPiastres: number;
  itemsTotalPiastres: number;
  canCheckout: boolean;
  updatedAt: string;
};

export type CartQuote = {
  itemsSubtotalPiastres: number;
  discountTotalPiastres: number;
  itemsTotalPiastres: number;
  deliveryFeePiastres: number;
  freeDelivery: boolean;
  totalPiastres: number;
  etaMin: number;
  etaMax: number;
  distanceMeters: number;
  canCheckout: boolean;
};

export type CreateMenuOrderInput = {
  restaurantId: string;
  storeCategory: string;
  pickup: { label: string; location: LatLng };
  destination: { label: string; location: LatLng };
  customerInstructions?: string;
  /** The total the passenger saw. The backend refuses with PRICE_CHANGED if it differs. */
  expectedTotalPiastres: number;
};
