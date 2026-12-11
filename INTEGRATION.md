# Passenger app: restaurant menu and cart (integration notes)

New code lives in `src/entities/restaurant-menu`, `src/entities/restaurant-cart`,
`src/features/restaurant-menu`, `src/features/restaurant-cart` and two routes under
`app/(app)/restaurants/[id]/`. The backend rules are in `BACKEND_API_CONTRACT.md` section 12 and the
ERD sections 8 and 9. Everything runs on mock data in dev (`__DEV__`).

## 1. Restaurant menu entry in `store-order-page.tsx`

`GET /stores/{storeId}` provides `hasMenu`. The store `id` is also the restaurant id used by the
menu/cart endpoints. The menu button replaces free-text ordering only for restaurants with a menu;
other restaurants and store categories keep the existing flow.

```tsx
import { MenuEntryButton } from '@/features/restaurant-menu/ui/restaurant-menu-components';

// After `const s = store.data;`:
const hasMenu = s.category === 'restaurants' && s.hasMenu;
```

In the JSX:

```tsx
{/* Order block: only for stores without a menu */}
{!hasMenu ? (
  <View className="mx-5 pb-4 pt-5"> ...the existing "طلبك" block, unchanged... </View>
) : null}
```

and the bottom bar:

```tsx
{hasMenu ? (
  <View
    className="px-5 pt-3"
    style={{ borderTopWidth: 1, borderTopColor: BRAND.line, paddingBottom: insets.bottom + 12, backgroundColor: BRAND.background }}>
    <MenuEntryButton
      onPress={() =>
        router.push(
          route(`/(app)/restaurants/${s.id}/menu?name=${encodeURIComponent(s.name)}`)
        )
      }
    />
  </View>
) : (
  /* the existing bottom bar (delivery fee + "اطلب كابتن"), unchanged */
)}
```

## 2. Assumptions to check

1. **API client.** `restaurant-menu-api.ts` and `restaurant-cart-api.ts` import
   `request` from `@/shared/api/client`.
2. **Existing pieces the new code imports:** `ThemedText`, `StatePanel` (with icon names
   `cloud-offline-outline` and `cart-outline`), `DestinationSheet`, `useReverseGeocode`,
   `useGetUserLocation`, `Destination` and `BRAND` (including `BRAND.dark`). The cart page imports
   from `features/store-order` to reuse the address search; if you forbid feature-to-feature
   imports, move those two to `shared`.
3. **`PRICE_CHANGED` body.** The cart page reads the new quote from `error.quote`, `error.details.quote`
   or `error.data.quote`. Point it at wherever your error helper puts the response body.
4. **Order tracking.** After checkout the cart page goes to
   `/(app)/orders/finding-captain?orderId=...`, the same route the free-text flow uses.
5. **Mock flag.** `USE_MOCK = __DEV__` in `restaurant-menu-api.ts` (the cart API reuses it).

## 3. What the model does not have

- No size or extras options: the item sheet has a quantity and a note. A size is a separate item.
- The "add to cart" button has no total, because the app does not calculate prices. Totals appear in
  the cart bar and the cart screen, from the backend.
- The cart has one note per item, and an item appears once per cart (adding it again adds quantity).
- There is no idempotency key. If the order response is lost, check the passenger's active order
  before sending again.
