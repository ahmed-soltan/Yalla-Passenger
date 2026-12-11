// entities/restaurant-menu/model/restaurant-menu-types.ts
// Shapes of BACKEND_API_CONTRACT.md section 12. All money is integer piastres and the
// backend sends every price, discount and total. The app never calculates money.

export type DiscountKind = 'PERCENTAGE' | 'FIXED_AMOUNT';

export type MenuDiscount = {
  type: DiscountKind;
  /** PERCENTAGE: the percent (10 = 10%). FIXED_AMOUNT: piastres. */
  value: number;
  discountedPricePiastres: number;
  endsAt: string | null;
};

export type MenuOption = {
  id: string;
  name: string;
  priceDeltaPiastres: number;
  isDefault: boolean;
  isAvailable: boolean;
};

export type MenuOptionGroup = {
  id: string;
  name: string;
  selectionType: 'SINGLE' | 'MULTIPLE';
  isRequired: boolean;
  minSelect: number;
  maxSelect: number;
  options: MenuOption[];
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  pricePiastres: number;
  isAvailable: boolean;
  discount: MenuDiscount | null;
  optionGroups: MenuOptionGroup[];
};

export type MenuCategory = {
  id: string;
  name: string;
  description: string | null;
  items: MenuItem[];
};

export type OfferType =
  'BUY_ONE_GET_ONE' | 'BUY_X_GET_Y' | 'PERCENTAGE' | 'FIXED_AMOUNT' | 'BUNDLE';

export type MenuOffer = {
  id: string;
  name: string;
  description: string | null;
  offerType: OfferType;
  endsAt: string | null;
  items: { menuItemId: string; quantity: number; role: 'QUALIFYING' | 'REWARD' }[];
};

export type RestaurantMenu = {
  restaurantId: string;
  categories: MenuCategory[];
  offers: MenuOffer[];
  updatedAt: string;
};
