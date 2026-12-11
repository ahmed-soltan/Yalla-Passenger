# Yalla Passenger Backend API Contract

This document lists the HTTP and SignalR contracts currently expected by the
passenger app.

## Conventions

- Unless noted otherwise, the base URL is the value of `expo.extra.apiBaseUrl`
  (`https://api.yalla.lt/api` in the current app configuration).
- Authenticated requests send:

  ```http
  Authorization: Bearer <accessToken>
  Content-Type: application/json
  ```

- Coordinates use decimal degrees: `{ "lat": 30.5587, "lng": 31.0142 }`.
- Money values are integer piasters. For example, `1500` means EGP 15.00.
- Dates and timestamps are ISO-8601 strings.
- Error responses should preferably use:

  ```json
  {
    "message": "Human-readable error",
    "code": "OPTIONAL_MACHINE_CODE"
  }
  ```

## Canonical order terminology

An order is the single backend resource shared by all passenger services.
Use `serviceType` as the only service discriminator in request payloads,
responses, local models, and realtime events. Its only supported values are:

```text
RIDE
STORE_DELIVERY
PARCEL
```

Do not send or return a separate `type`, `orderType`, or lowercase service
value such as `ride`, `order`, or `parcel`.

## 1. Authentication

### POST `/auth/signup/request-otp`

Payload:

```json
{
  "phoneNumber": "+201012345678",
  "accountType": "PASSENGER"
}
```

Response:

```json
{
  "verificationId": "verification-id",
  "expiresAt": "2026-11-17T13:30:00Z"
}
```

### POST `/auth/login/request-otp`

Payload:

```json
{
  "phoneNumber": "+201012345678"
}
```

Response:

```json
{
  "verificationId": "verification-id",
  "expiresAt": "2026-11-17T13:30:00Z"
}
```

### POST `/auth/signup/verify-otp`

Payload:

```json
{
  "verificationId": "verification-id",
  "phoneNumber": "+201012345678",
  "code": "123456",
  "accountType": "PASSENGER"
}
```

Response:

```json
{
  "accessToken": "access-token",
  "refreshToken": "refresh-token",
  "requiresProfileCompletion": true,
  "user": {
    "id": "passenger-id",
    "phoneNumber": "+201012345678",
    "fullName": null,
    "email": null,
    "avatarUrl": null,
    "dateOfBirth": null,
    "gender": null,
    "role": "PASSENGER"
  }
}
```

### POST `/auth/login/verify-otp`

Payload:

```json
{
  "verificationId": "verification-id",
  "phoneNumber": "+201012345678",
  "code": "123456"
}
```

Response: same shape as `/auth/signup/verify-otp`.

### GET `/auth/me`

Payload: none.

Response:

```json
{
  "id": "passenger-id",
  "phoneNumber": "+201012345678",
  "fullName": "Ahmed Sultan",
  "email": "ahmed@example.com",
  "avatarUrl": null,
  "dateOfBirth": "2004-02-21",
  "gender": "MALE",
  "role": "PASSENGER"
}
```

### PATCH `/auth/me`

Payload:

```json
{
  "fullName": "Ahmed Sultan",
  "email": "ahmed@example.com",
  "dateOfBirth": "2004-02-21",
  "gender": "MALE",
  "avatarUrl": "https://cdn.example.com/avatar.jpg"
}
```

Optional values may be `null` to clear them.

Response: updated passenger object, same shape as `/auth/me`.

### POST `/auth/complete-profile`

Payload:

```json
{
  "fullName": "Ahmed Sultan",
  "email": "ahmed@example.com",
  "avatarUrl": "https://cdn.example.com/avatar.jpg",
  "dateOfBirth": "2004-02-21",
  "gender": "MALE"
}
```

Response: updated passenger object, same shape as `/auth/me`.

### POST `/auth/refresh`

Payload:

```json
{
  "refreshToken": "refresh-token"
}
```

Response:

```json
{
  "accessToken": "new-access-token",
  "refreshToken": "new-refresh-token"
}
```

### POST `/auth/logout`

Payload:

```json
{
  "refreshToken": "refresh-token"
}
```

Response: `204 No Content`.

## 2. Home, stores, and locations

### GET `/restaurants/nearby`

Query parameters:

```text
longitude=31.0129&latitude=30.5538
```

Response:

```json
[
  {
    "id": "restaurant-1",
    "name": "Restaurant name",
    "category": "restaurants",
    "cuisine": "Burgers",
    "rating": 4.7,
    "ratingCount": 180,
    "imageUrl": "https://cdn.example.com/store.jpg",
    "isOpen": true,
    "badge": null,
    "distanceMeters": 1800,
    "etaMin": 25,
    "etaMax": 35,
    "deliveryFee": 1500,
    "freeDelivery": false
  }
]
```

Delivery fee calculation
My suggested starting model
I'd use a base fee that covers the first 2 KM, then charge an additional amount for every kilometer afterward.
Yalla delivery pricing
Minimum delivery fee
30 EGP

Included distance
2 KM

Additional kilometer
5 EGP

Maximum normal distance
10 KM

Formula:
\[
Fee = 30 + 5 \times \lceil \max(0,d-2)\rceil
\]

Where \(d\) is the actual road distance in kilometers.

`/supermarkets/nearby` and `/pharmacies/nearby` use the same query and response
shape.

### GET `/stores`

Returns paginated stores near the passenger.

Query parameters:

```text
category=restaurants
lat=30.5538
lng=31.0129
sort=distance
open=true
freeDelivery=true
q=burger
cursor=eyJvZmZzZXQiOjZ9
limit=6
```

`category`, `open`, `freeDelivery`, `q`, and `cursor` are optional.
`sort` is `distance`, `rating`, or `eta`.

Response:

```json
{
  "items": [
    {
      "id": "store_123",
      "name": "Burger House",
      "category": "restaurants",
      "cuisine": "Burgers",
      "rating": 4.7,
      "ratingCount": 842,
      "imageUrl": "https://cdn.example.com/stores/store_123.jpg",
      "isOpen": true,
      "badge": null,
      "distanceMeters": 850,
      "etaMin": 20,
      "etaMax": 35,
      "deliveryFee": 1500,
      "freeDelivery": false
    }
  ],
  "nextCursor": "eyJvZmZzZXQiOjEyfQ=="
}
```

`deliveryFee` is expressed in piastres. `nextCursor` is `null` on the last page.

### GET `/stores/{storeId}`

Query parameters:

```text
lat=30.5538&lng=31.0129
```

Response:

```json
{
  "id": "store-1",
  "name": "Store name",
  "category": "restaurants",
  "cuisine": "Burgers",
  "rating": 4.7,
  "ratingCount": 180,
  "imageUrl": "https://cdn.example.com/store.jpg",
  "isOpen": true,
  "statusText": "Closes at 11 PM",
  "badge": null,
  "address": "Store address",
  "location": { "lat": 30.5632, "lng": 31.0087 },
  "phone": "0482345678",
  "deliveryFeePiastres": 1500,
  "distanceMeters": 1800,
  "hasMenu": true
}
```

`hasMenu` is `true` only for a restaurant that has an active menu with at least one item
(section 12). When it is `true` the app shows the menu and cart flow and does **not** offer the
free-text request; when it is `false` the free-text store delivery request (section 3) is used.
The field is `false` for non-restaurants and restaurants without a menu. For a restaurant, the `id`
returned here is also the `restaurantId` used by the menu and cart endpoints in section 12.

### GET `/places/autocomplete`

Query parameters:

```text
q=University&lat=30.5538&lng=31.0129&sessionToken=places-session-token
```

Response:

```json
{
  "items": [
    {
      "placeId": "place-1",
      "primary": "Menoufia University",
      "secondary": "Shibin El Kom, Menoufia"
    }
  ]
}
```

### GET `/places/{placeId}`

Query parameters:

```text
sessionToken=places-session-token
```

Response:

```json
{
  "label": "Menoufia University",
  "location": { "lat": 30.5587, "lng": 31.0142 }
}
```

### GET `/geo/reverse`

Query parameters:

```text
lat=30.5587&lng=31.0142
```

Response:

```json
{
  "label": "Street name",
  "formatted": "Street name, Shibin El Kom, Menoufia",
  "street": "Street name",
  "city": "Shibin El Kom"
}
```

The app uses this same endpoint both for destination reverse geocoding and for
displaying the passenger's current address. The `street` and `city` fields are
optional; `label` and `formatted` are required.

## 3. Quotes and order creation

Parcel and store delivery use `POST /orders`. Rides use the dedicated endpoints
below.

### GET `/orders/quote` — ride

Query parameters:

```text
serviceType=RIDE&pickupLatitude=30.5538&pickupLongitude=31.0129&destinationLatitude=30.5662&destinationLongitude=31.0251&vehicleType=CAR
```

The backend returns the available ride options for all supported vehicle types in `options`.
The top-level `vehicleType` and `pricing` describe the requested type; each option's `etaSeconds`
is `null` when no captain is available for that option. The client must use these options as
returned rather than creating or estimating options locally.

Response:

```json
{
  "quoteId": "quote_123",
  "serviceType": "RIDE",
  "vehicleType": "CAR",
  "estimatedDistanceMeters": 7900,
  "estimatedDurationSeconds": 1080,
  "route": {
    "encodedPolyline": "encoded_polyline_here"
  },
  "options": [
    {
      "id": "CAR_ECONOMY",
      "vehicleType": "CAR",
      "name": "اقتصادي",
      "description": "٤ ركاب",
      "etaSeconds": 180,
      "farePiastres": 11000
    },
    {
      "id": "CAR_COMFORT",
      "vehicleType": "CAR",
      "name": "مريح",
      "description": "٤ ركاب",
      "etaSeconds": null,
      "farePiastres": 13500
    },
    {
      "id": "MOTORCYCLE",
      "vehicleType": "MOTORCYCLE",
      "name": "موتوسيكل",
      "description": "لراكب واحد",
      "etaSeconds": 240,
      "farePiastres": 7000
    },
    {
      "id": "SCOOTER",
      "vehicleType": "SCOOTER",
      "name": "سكوتر",
      "description": "لراكب واحد",
      "etaSeconds": 300,
      "farePiastres": 6500
    }
  ],
  "pricing": {
    "currency": "EGP",
    "recommendedFarePiastres": 11000,
    "minimumFarePiastres": 8500,
    "maximumSuggestedFarePiastres": 15000,
    "commissionRateBasisPoints": 1500
  }
}
```

Include a required `idempotencyKey` in the request body for every ride, parcel, and
store-delivery creation. The passenger app generates one key per order attempt and reuses it
when retrying the same payload. The backend scopes keys to the passenger: replaying the same key
with the same payload returns the original order response without creating another order; reusing
the key with a different payload returns `409 IDEMPOTENCY_KEY_REUSED`. Use a new key when the
passenger changes the request.

### POST `/rides`

Payload:

```json
{
  "idempotencyKey": "order_abc123",
  "quoteId": "quote_123",
  "optionId": "CAR_ECONOMY",
  "vehicleType": "CAR",
  "pickup": {
    "latitude": 30.5538,
    "longitude": 31.0129,
    "address": "Shibin El Kom - Stadium Street"
  },
  "destination": {
    "latitude": 30.5662,
    "longitude": 31.0251,
    "address": "Shibin El Kom - Faculty of Engineering"
  },
  "passengerOfferedFarePiastres": 10000,
  "passengerNote": "I'm standing near the entrance"
}
```

`optionId` must identify an option returned by the quote referenced by `quoteId`.

Response:

```json
{
  "id": "ride_123",
  "status": "SEARCHING",
  "vehicleType": "CAR",
  "pickup": {
    "latitude": 30.5538,
    "longitude": 31.0129,
    "address": "Shibin El Kom - Stadium Street"
  },
  "destination": {
    "latitude": 30.5662,
    "longitude": 31.0251,
    "address": "Shibin El Kom - Faculty of Engineering"
  },
  "trip": {
    "estimatedDistanceMeters": 7900,
    "estimatedDurationSeconds": 1080
  },
  "pricing": {
    "passengerOfferedFarePiastres": 10000,
    "currency": "EGP",
    "commissionRateBasisPoints": 1500,
    "estimatedCaptainNetPiastres": 8500
  },
  "createdAt": "2026-11-17T10:30:00Z",
  "expiresAt": "2026-11-17T10:35:00Z"
}
```

### POST `/rides/{rideId}/accept`

Payload: `{}`.

Response:

```json
{
  "rideId": "ride_123",
  "status": "ACCEPTED",
  "captain": {
    "id": "captain_123",
    "name": "Mohamed Ahmed",
    "phone": "01012345678",
    "photoUrl": "https://example.com/captain.jpg",
    "rating": 4.8,
    "vehicle": {
      "type": "CAR",
      "brand": "Hyundai",
      "model": "Verna",
      "color": "White",
      "plateNumber": "م ن ب 1234"
    }
  },
  "pricing": {
    "agreedFarePiastres": 10000,
    "commissionRateBasisPoints": 1500,
    "commissionAmountPiastres": 1500,
    "captainNetAmountPiastres": 8500,
    "currency": "EGP",
    "settlementStatus": "PENDING"
  },
  "acceptedAt": "2026-11-17T10:31:00Z"
}
```

### POST `/rides/{rideId}/reject`

Payload:

```json
{ "reason": "FARE_TOO_LOW" }
```

Response:

```json
{
  "rideId": "ride_123",
  "dispatchStatus": "REJECTED",
  "message": "Ride request rejected successfully"
}
```

### POST `/rides/{rideId}/counteroffers`

Payload:

```json
{
  "captainCounterFarePiastres": 12000,
  "captainMessage": "The distance is a bit long"
}
```

Response:

```json
{
  "id": "counter_456",
  "rideId": "ride_123",
  "status": "PENDING",
  "captainCounterFarePiastres": 12000,
  "currency": "EGP",
  "commissionRateBasisPoints": 1500,
  "estimatedCaptainNetPiastres": 10200,
  "captainMessage": "The distance is a bit long",
  "createdAt": "2026-11-17T10:31:30Z",
  "expiresAt": "2026-11-17T10:33:30Z"
}
```

### POST `/rides/{rideId}/counteroffers/{counterOfferId}/accept`

Payload: `{}`.

Response: same shape as `/rides/{rideId}/accept`.

### POST `/rides/{rideId}/counteroffers/{counterOfferId}/reject`

Payload:

```json
{ "reason": "PRICE_TOO_HIGH" }
```

Response:

```json
{
  "rideId": "ride_123",
  "status": "SEARCHING",
  "counterOffer": {
    "id": "counter_456",
    "status": "REJECTED"
  },
  "message": "Counteroffer rejected successfully"
}
```

### POST `/rides/{rideId}/cancel`

Payload:

```json
{ "reason": "CHANGED_MY_MIND" }
```

Response:

```json
{
  "rideId": "ride_123",
  "status": "CANCELLED",
  "cancelledById": "passenger-123",
  "cancelledAt": "2026-11-17T10:33:00Z"
}
```

The ride-specific accept, reject, and captain counteroffer endpoints are
included for the captain/dispatch API contract. The passenger app currently
uses the counteroffer accept/reject and cancel operations.

The `counteroffers` resource maps to the ERD's `ORDER_CAPTAIN_OFFER` entity.
It represents a captain's dispatch offer and negotiation state; it is not a
separate order subtype. On acceptance, the backend must create the active
`ORDER_ASSIGNMENT`, copy the accepted amount to
`RIDE_ORDER.agreedFarePiastres`, and allow only one active assignment.

### SignalR order events

The app connects to:

```text
https://api.yalla.lt/orderHub
```

The URL is configurable through `expo.extra.orderHubUrl`. The connection uses
the access token as a bearer token. After connecting, the client invokes:

```text
JoinOrder(orderId)
LeaveOrder(orderId)
```

The backend should publish these events through the order hub for rides, parcels,
and store deliveries. Event payloads must include `orderId` (or `rideId` for
legacy ride events) so the app can associate the event with the active order.

| Event                 | Recipient             | Description                        |
| --------------------- | --------------------- | ---------------------------------- |
| `NewOrderRequest`     | Captain               | New order dispatched               |
| `OrderRequestExpired` | Captain               | Dispatch expired                   |
| `OrderRequestTaken`   | Captain               | Another captain accepted           |
| `OrderCounterOffered` | Passenger             | Captain sent a counteroffer        |
| `OrderAccepted`       | Passenger             | Captain assigned                   |
| `OrderCancelled`      | Passenger and Captain | Order cancelled                    |
| `OrderExpired`        | Passenger             | No captain accepted before timeout |

For backwards compatibility, the client also accepts `RideAccepted`,
`RideCounterOffered`, `RideCancelled`, and `RideExpired`. Captain location
updates are sent through the dedicated tracking hub below, not this order hub.

`NewRideRequest` payload:

```json
{
  "rideId": "ride_123",
  "pickup": {
    "latitude": 30.5538,
    "longitude": 31.0129,
    "address": "Shibin El Kom - Stadium Street"
  },
  "destination": {
    "latitude": 30.5662,
    "longitude": 31.0251,
    "address": "Shibin El Kom - Faculty of Engineering"
  },
  "trip": {
    "estimatedDistanceMeters": 7900,
    "estimatedDurationSeconds": 1080
  },
  "pickupDistanceMeters": 1200,
  "pickupEtaSeconds": 240,
  "passengerOfferedFarePiastres": 10000,
  "estimatedCaptainNetPiastres": 8500,
  "currency": "EGP",
  "expiresAt": "2026-11-17T10:35:00Z"
}
```

### GET `/orders/quote` — parcel

Query parameters:

```text
serviceType=PARCEL&pickupLat=30.5538&pickupLng=31.0129&destLat=30.5587&destLng=31.0142&packageSize=MEDIUM&packageCount=2
```

Response:

```json
{
  "shippingFeePiastres": 4000,
  "etaMin": 25,
  "etaMax": 35,
  "distanceMeters": 6400,
  "vehicleType": "MOTORCYCLE"
}
```

### GET `/orders/quote` — store delivery

Query parameters:

```text
storeId=store-1&destLat=30.5587&destLng=31.0142
```

For a place selected by the passenger that is not in the store catalog, quote by its coordinates:

```text
pickupLat=30.5632&pickupLng=31.0087&destLat=30.5587&destLng=31.0142
```

The response has the same shape as a catalog store quote.

Response:

```json
{
  "deliveryFeePiastres": 1500,
  "freeDelivery": false,
  "etaMin": 25,
  "etaMax": 35,
  "distanceMeters": 2100
}
```

### POST `/orders`

Create a parcel or store-delivery order through this single endpoint; rides use `POST /rides`.
The `serviceType` selects the order type. For `STORE_DELIVERY`, menu checkout supplies
`storeId`, `pickup`, and `expectedTotalPiastres` instead of free-text `items`.

#### Parcel request

Payload:

```json
{
  "idempotencyKey": "order_abc123",
  "serviceType": "PARCEL",
  "pickup": {
    "label": "Sender address",
    "location": { "lat": 30.5538, "lng": 31.0129 }
  },
  "destination": {
    "label": "Receiver address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "sender": { "name": "Sender name", "phone": "01012345678" },
  "receiver": { "name": "Receiver name", "phone": "01112345678" },
  "package": {
    "type": "DOCUMENTS",
    "size": "SMALL",
    "description": "Documents",
    "quantity": 1,
    "isFragile": false,
    "declaredValuePiastres": 0
  },
  "paidBy": "SENDER",
  "payments": [{ "purpose": "SERVICE_FEE", "method": "CASH" }],
  "deliveryNotes": "Call on arrival"
}
```

#### Store-delivery request

Payload:

```json
{
  "idempotencyKey": "order_abc123",
  "serviceType": "STORE_DELIVERY",
  "storeId": "store-1",
  "storeCategory": "restaurants",
  "pickup": {
    "label": "pickup address",
    "location": { "lat": 30.5632, "lng": 31.0087 }
  },
  "destination": {
    "label": "Destination address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "items": [{ "name": "Chicken burger", "quantity": 2, "unit": null }],
  "customerInstructions": "No onions",
  "attachmentFileIds": ["file-123"],
  "payments": [
    { "purpose": "GOODS", "method": "CASH" },
    { "purpose": "SERVICE_FEE", "method": "CASH" }
  ]
}
```

A restaurant with a menu (`hasMenu`) is ordered through the cart instead, see section 12
using the menu-checkout payload below. The free-text payload above stays for stores without a menu;
this includes restaurants where `hasMenu` is `false`. Catalog-store orders use the `storeId` returned
by `GET /stores/{storeId}`. Menu checkout uses the same catalog `storeId`; the `restaurantId`
path parameter on menu/cart endpoints identifies that store.

#### Custom-place store-delivery request

When the passenger selects a pickup point that is not in the store catalog, omit `storeId` and send
the selected category and address snapshot with the pickup coordinates:

```json
{
  "serviceType": "STORE_DELIVERY",
  "idempotencyKey": "order_abc123",
  "storeCategory": "restaurants",
  "pickup": {
    "label": "pickup address",
    "location": { "lat": 30.5632, "lng": 31.0087 }
  },
  "destination": {
    "label": "Destination address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "items": [{ "name": "Chicken burger", "quantity": 1, "unit": null }],
  "customerInstructions": "Chicken burger",
  "attachmentFileIds": ["file-123"],
  "payments": [
    { "purpose": "SERVICE_FEE", "method": "CASH",
    { "purpose": "GOODS", "method": "CASH" }
  }]
}
```

The backend must quote from `pickupLat`/`pickupLng` when `storeId` is absent, and persist the
category, address snapshot, and pickup coordinates on the resulting free-text order.

#### Menu-checkout request

```json
{
  "idempotencyKey": "order_abc123",
  "serviceType": "STORE_DELIVERY",
  "storeId": "store-123",
  "pickup": {
    "label": "pickup address",
    "location": { "lat": 30.5632, "lng": 31.0087 }
  },
  "destination": {
    "label": "شارع سعد زغلول، شبين الكوم",
    "address": "شارع سعد زغلول، شبين الكوم",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "customerInstructions": "اتصل لما توصل",
  "expectedTotalPiastres": 19600,
  "payments": [
    { "purpose": "GOODS", "method": "CASH" },
    { "purpose": "SERVICE_FEE", "method": "CASH" }
  ]
}
```

The backend re-prices the cart, creates the restaurant order (`Orders` and its items and applied
offers) and the delivery order, and removes the cart items in the same transaction. If the response
is lost, the app retries the exact request with the same `idempotencyKey`; the backend returns the
created order even though the cart has already been converted. A changed request (including a
passenger-confirmed new total after `PRICE_CHANGED`) uses a new key. Errors:

| Status | `code`                   | When                                                                                                                                                                                                                    |
| ------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 409    | `PRICE_CHANGED`          | The total differs from `expectedTotalPiastres`. The response body includes `code: "PRICE_CHANGED"` and the new `quote` (same shape as the cart quote); nothing was created. The app shows the new total and asks again. |
| 409    | `IDEMPOTENCY_KEY_REUSED` | The key was already used with a different request payload.                                                                                                                                                              |
| 409    | `CART_HAS_ISSUES`        | Some line has an `issue`.                                                                                                                                                                                               |
| 409    | `CART_EMPTY`             | There is nothing in the cart and no matching idempotent request exists.                                                                                                                                                 |
| 409    | `STORE_CLOSED`           | The restaurant is closed.                                                                                                                                                                                               |

All variants return `{ "orderId": "order-123" }`.
The order then follows section 4 (tracking, cancel, rating). The captain collects the cart total in
cash from the passenger.

For `STORE_DELIVERY`, the order details response exposes the persisted
`DELIVERY_ITEM` rows through `items` and any recorded `DELIVERY_RECEIPT`
through a receipt field. The passenger-facing creation response does not wait
for a receipt; the captain/store workflow records it later.

The `items` value is an array of `{ id, name, details, quantity, unit, status,
estimatedUnitPricePiastres }`, and `deliveryReceipt` is either `null` or
`{ id, fileUploadId, amountPiastres, purchasedAt, uploadedAt }`.

## 4. Orders and live tracking

### GET `/orders`

Returns the passenger's order activity for the Orders tab.

Query parameters:

```text
scope=active&limit=50
```

`scope` is either `active` or `past`.

Response:

```json
{
  "items": [
    {
      "id": "order_123",
      "serviceType": "RIDE",
      "title": "Ride to Menoufia University",
      "subtitle": "From Stadium Street",
      "status": "IN_PROGRESS",
      "progress": 0.35,
      "totalPiastres": 5950,
      "createdAt": "2026-11-17T10:30:00Z"
    }
  ]
}
```

Supported `serviceType` values: `RIDE`, `STORE_DELIVERY`, `PARCEL`.

Supported `status` values: `SEARCHING`, `ACCEPTED`, `ARRIVED`, `IN_PROGRESS`,
`COMPLETED`, `CANCELLED`, and `EXPIRED`.

### GET `/orders/{orderId}`

Returns the order details resource used by both the order-details screen and
the finding-captain screen. The response should be a superset of the fields
shown below. Fields that do not apply to the service or current order state
may be `null`.

Response:

```json
{
  "id": "order-123",
  "orderNumber": "YL-10482",
  "serviceType": "RIDE",
  "status": "IN_PROGRESS",
  "createdAt": "2026-11-17T13:00:00Z",
  "title": "Ride",
  "store": null,
  "pickup": {
    "label": "Pickup address",
    "location": { "lat": 30.5538, "lng": 31.0129 }
  },
  "destination": {
    "label": "Destination address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "items": null,
  "deliveryReceipt": null,
  "captain": {
    "id": "captain-1",
    "name": "Captain name",
    "vehicle": "Toyota Corolla, white",
    "plate": "4582 ع ن د"
  },
  "cancelReason": null,
  "fare": {
    "lines": [{ "label": "Ride fare", "amountPiastres": 5950, "kind": "charge" }],
    "totalPiastres": 5950
  },
  "payments": [
    {
      "purpose": "SERVICE_FEE",
      "method": "CASH",
      "status": "PENDING",
      "amountPiastres": 5950,
      "paidByType": "PASSENGER",
      "paidToType": "CAPTAIN"
    }
  ],
  "myRating": null,
  "canRate": false,
  "canReorder": false,
  "amountPiastres": 5950
}
```

For `STORE_DELIVERY`, the same resource includes `source`, which is `"FREE_TEXT"` or `"MENU"`.
Free-text orders have `pricing` and `appliedOffers` set to `null`. Menu orders include menu-item
pricing and applied offers in this resource; for example:

```json
{
  "source": "MENU",
  "items": [
    {
      "id": "oi_1",
      "name": "كشري وسط",
      "quantity": 2,
      "unit": null,
      "details": "من غير بصل مقلي",
      "menuItemId": "item_1",
      "unitPricePiastres": 4500,
      "lineDiscountPiastres": 900,
      "lineTotalPiastres": 8100
    }
  ],
  "appliedOffers": [
    { "offerId": "offer_2", "name": "خصم ١٠٪ على الكشري", "discountPiastres": 900 }
  ],
  "pricing": {
    "itemsSubtotalPiastres": 19000,
    "discountTotalPiastres": 1900,
    "deliveryFeePiastres": 2500,
    "totalPiastres": 19600
  }
}
```

For menu orders, `details` is the item's note. Names, prices, and offers are snapshots, so an old
order never changes when the menu does. These fields extend this endpoint's response; they do not
represent a second order-details endpoint.

When the finding-captain screen consumes this endpoint, it requires at least
`id`, `serviceType`, `status`, `createdAt`, pickup and destination locations,
and `amountPiastres`. During that flow, the supported search statuses are
`SEARCHING`, `ACCEPTED`, `NO_CAPTAIN`, and `CANCELLED`. Once a captain is
assigned, the normal order lifecycle continues with `ACCEPTED`, `ARRIVED`,
`IN_PROGRESS`, `COMPLETED`, or `CANCELLED`.

All `ORDER.status` values use the uppercase enum values defined above. The
tracking endpoint may additionally return `AT_PICKUP` and `AT_DESTINATION` as
transport-specific progress states.

### POST `/orders/{orderId}/cancel`

Payload: none.

Response: `204 No Content`.

### POST `/orders/{orderId}/retry-search`

Payload: none.

Response: `204 No Content`.

### GET `/orders/{orderId}/tracking`

The passenger app requests this once when the tracking screen opens. It returns
the order and captain details that are stable for the tracking session. It is
not polled for live captain movement; location and live tracking changes are
delivered by the per-order SignalR hub below.

Response:

```json
{
  "orderId": "order-123",
  "serviceType": "RIDE",
  "status": "IN_PROGRESS",
  "etaSeconds": 480,
  "canCancel": false,
  "captain": {
    "id": "captain-1",
    "name": "Captain name",
    "rating": 4.9,
    "tripsCount": 1240,
    "avatarUrl": "https://cdn.example.com/captain.jpg",
    "phone": "01012345678",
    "vehicle": {
      "description": "Toyota Corolla, white",
      "plate": "4582 ع ن د"
    }
  },
  "pickup": {
    "label": "Pickup address",
    "location": { "lat": 30.5538, "lng": 31.0129 }
  },
  "destination": {
    "label": "Destination address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  },
  "routeToPickup": [],
  "routeToDestination": [
    { "lat": 30.5571, "lng": 31.0102 },
    { "lat": 30.5587, "lng": 31.0142 }
  ],
  "amountPiastres": 5950,
  "code": "4821"
}
```

`routeToPickup` and `routeToDestination` are optional computed route snapshots;
they are not persisted as columns on `ORDER_TRACKING_POINT`. The tracking
history stores location samples and ETA data only. The snapshot may include an
initial status, ETA, and route, but the live values are updated by the tracking
hub.

### SignalR order tracking hub

The tracking screen opens a separate SignalR connection for the active order.
The URL is configurable through `expo.extra.trackingHubUrl`; it must contain
the `{orderId}` placeholder, which the app replaces with the URL-encoded order
ID. The default route is:

```text
https://api.yalla.lt/api/orders/{orderId}/trackingHub
```

The access token is sent as a bearer token. The server must authorize that the
authenticated passenger can access the order. The connection is closed when
the tracking screen closes or the order completes/cancels. On connection and
reconnection, send the latest known captain position immediately, then publish
updates as new position samples arrive.

`CaptainLocationUpdated` payload:

```json
{
  "orderId": "order-123",
  "captainLocation": {
    "location": { "lat": 30.5571, "lng": 31.0102 },
    "updatedAt": "2026-11-17T13:20:00Z"
  },
  "status": "IN_PROGRESS",
  "etaSeconds": 480,
  "canCancel": false,
  "routeToPickup": [],
  "routeToDestination": [
    { "lat": 30.5571, "lng": 31.0102 },
    { "lat": 30.5662, "lng": 31.0251 }
  ]
}
```

`captainLocation` is required. `status`, `etaSeconds`, `canCancel`, and route
arrays are optional and, when provided, replace the corresponding live values
from the initial HTTP snapshot. The passenger app chooses localized status
text from its `serviceType` and `status` mapping; the backend does not send
status text. The server should
emit this event only to the authorized passenger's connection for this order.

Supported tracking statuses: `HEADING_TO_PICKUP`, `AT_PICKUP`,
`IN_PROGRESS`, `AT_DESTINATION`, `COMPLETED`, `CANCELLED`.

## 5. Ratings and trip sharing

### GET `/orders/{orderId}/rating-context`

Response:

```json
{
  "orderId": "order-123",
  "serviceType": "RIDE",
  "vehicleType": "CAR",
  "captain": {
    "name": "Captain name",
    "vehicle": "Toyota Corolla, white"
  },
  "amountPiastres": 5950,
  "alreadyRated": false,
  "rating": null,
  "tippingEnabled": true,
  "tipOptionsPiastres": [500, 1000, 2000]
}
```

### POST `/orders/{orderId}/rating`

Payload:

```json
{
  "stars": 5,
  "comment": "Great trip",
  "tipPiastres": 500
}
```

Response: `204 No Content`.

### POST `/orders/{orderId}/share-link`

Payload: none.

Response:

```json
{
  "url": "https://yalla.app/t/order-123"
}
```

The public link should expose only the captain's location and ETA until the
order ends.

### POST `/orders/{orderId}/share-contacts`

Payload: none.

Response:

```json
{
  "sent": 2
}
```

## 6. Account data

### GET `/saved-places`

Response:

```json
[
  {
    "id": "place-1",
    "type": "HOME",
    "name": "Home",
    "address": "Home address",
    "location": { "lat": 30.5587, "lng": 31.0142 }
  }
]
```

The backend should keep at most one `HOME` and one `WORK` place.

### POST `/saved-places`

Payload:

```json
{
  "type": "HOME",
  "name": "Home",
  "address": "Home address",
  "location": { "lat": 30.5587, "lng": 31.0142 }
}
```

Response: created saved-place object, same shape as the list item.

### PUT `/saved-places/{placeId}`

Payload: same as `POST /saved-places`, with optional `id`.

Response: updated saved-place object.

### DELETE `/saved-places/{placeId}`

Payload: none.

Response: `204 No Content`.

### GET `/trusted-contacts`

Response:

```json
[
  {
    "id": "contact-1",
    "name": "Contact name",
    "phone": "01012345678"
  }
]
```

Maximum supported contacts: 3.

### POST `/trusted-contacts`

Payload:

```json
{
  "name": "Contact name",
  "phone": "01012345678"
}
```

Response:

```json
{
  "id": "contact-1",
  "name": "Contact name",
  "phone": "01012345678"
}
```

### DELETE `/trusted-contacts/{contactId}`

Payload: none.

Response: `204 No Content`.

### GET `/support-info`

Response:

```json
{
  "phone": "19999",
  "whatsapp": "201012345678",
  "hours": "Every day, 9 AM - 10 PM"
}
```

### DELETE `/auth/me`

Payload: none.

Response: `204 No Content`.

## 7. Notifications and closed-app order updates

The app registers the passenger's Expo push token so the backend can notify the
passenger when the app is backgrounded or closed. The backend must send Expo
push notifications for order events; the app cannot poll reliably after
termination.

### POST `/devices/push-tokens`

The app sends a token after the passenger signs in and push permission is
granted. It only sends the token again when it changes.

Payload:

```json
{
  "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "platform": "android",
  "device": {
    "deviceId": "device-id",
    "deviceName": "Ahmed's phone",
    "platform": "android",
    "deviceModel": "Pixel 8"
  }
}
```

Response: `204 No Content`.

### DELETE `/devices/push-tokens`

Payload:

```json
{
  "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
}
```

Response: `204 No Content`.

### Expo push notification payload

Send push notifications through Expo's push service with:

```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Captain assigned",
  "body": "Your captain is on the way.",
  "data": {
    "type": "CAPTAIN_ASSIGNED",
    "orderId": "order-123"
  },
  "channelId": "orders",
  "sound": "default"
}
```

Supported `data.type` values:

```text
CAPTAIN_ASSIGNED
CAPTAIN_ARRIVED
TRIP_STARTED
CAPTAIN_AT_DESTINATION
ORDER_COMPLETED
ORDER_CANCELLED
NO_CAPTAIN
CHAT_MESSAGE
HELP_UPDATE
PROMO
SYSTEM
```

### GET `/notifications`

Query parameters:

```text
cursor=optional-cursor&limit=20
```

Response:

```json
{
  "items": [
    {
      "id": "notification-1",
      "type": "CAPTAIN_ASSIGNED",
      "title": "Captain assigned",
      "body": "Your captain is on the way.",
      "createdAt": "2026-11-17T13:20:00Z",
      "isRead": false,
      "readAt": null,
      "orderId": "order-123"
    }
  ],
  "nextCursor": null,
  "unreadCount": 1
}
```

### GET `/notifications/unread-count`

Payload: none.

Response:

```json
{
  "count": 1
}
```

### POST `/notifications/{notificationId}/read`

Payload: none.

Response: `204 No Content`.

### POST `/notifications/read-all`

Payload: none.

Response: `204 No Content`.

### GET `/notification-settings`

Response:

```json
{
  "orders": true,
  "chat": true,
  "promos": true
}
```

### PUT `/notification-settings`

Payload:

```json
{
  "orders": true,
  "chat": false,
  "promos": true
}
```

Response: updated notification settings, same shape as the request.

## 8. Help and support requests

### GET `/orders/{orderId}/help`

Response:

```json
{
  "orderId": "order-123",
  "orderNumber": "YL-10482",
  "serviceType": "RIDE",
  "title": "Ride",
  "createdAt": "2026-11-17T13:00:00Z",
  "statusLabel": "In progress",
  "isActive": true,
  "captainPhone": "01012345678",
  "supportPhone": "19999",
  "issues": [
    {
      "id": "late",
      "label": "Captain is late",
      "hint": null,
      "detailsRequired": true
    }
  ]
}
```

### POST `/orders/{orderId}/help-requests`

Payload:

```json
{
  "issueId": "late",
  "message": "The captain has not moved for 10 minutes."
}
```

Response:

```json
{
  "ticketNumber": "HLP-20931"
}
```

## 9. Chat

### GET `/orders/{orderId}/messages`

Response:

```json
{
  "items": [
    {
      "id": "message-1",
      "senderType": "CAPTAIN",
      "senderId": "captain-1",
      "text": "I am on the way.",
      "createdAt": "2026-11-17T13:20:00Z",
      "status": "read"
    }
  ],
  "chatOpen": true,
  "captain": {
    "name": "Captain name",
    "phone": "01012345678",
    "vehicle": "Toyota Corolla, white"
  }
}
```

### SignalR chat hub `https://api.yalla.lt/chatHub`

The app reads this URL from `expo.extra.chatHubUrl`; it is
`https://api.yalla.lt/chatHub` in the current configuration. The connection
uses the same access token as REST requests, supplied as a bearer token. The
server must authenticate the connection and authorize access to the requested
order before accepting hub methods.

After connecting, the client invokes:

```text
JoinOrderChat(orderId)
LeaveOrderChat(orderId)
SendMessage(orderId, clientId, text)
SendTyping(orderId)
MarkRead(orderId)
```

The server must validate the authenticated participant's access to `orderId`
for every method, and publish chat events only to the order's chat participants.
On SignalR reconnect, the client rejoins the order chat. The client also retries
failed connections with exponential backoff; a deliberate close does not
reconnect.

Persisted chat messages use authenticated sender identity: exactly one of
`passengerId` or `captainId` is set. The REST response exposes this as
`senderType` and `senderId`; `fromMe` is derived by the client and is not a
server field. `clientId` is used only to correlate a passenger's transient
message acknowledgement and is not persisted.

Server-to-client SignalR events:

| Event                 | Arguments                     | Description                                          |
| --------------------- | ----------------------------- | ---------------------------------------------------- |
| `MessageReceived`     | `message: ChatMessage`        | New persisted message, sent to the other participant |
| `MessageAcknowledged` | `{ clientId, id, createdAt }` | Passenger's own message persisted                    |
| `CaptainTyping`       | none                          | Captain is typing                                    |
| `MessagesRead`        | `{ at }`                      | Captain read messages through this time              |
| `ChatClosed`          | none                          | Order chat is no longer available                    |

`MessageAcknowledged` payload:

```json
{
  "clientId": "local-message-1",
  "id": "message-2",
  "createdAt": "2026-11-17T13:21:00Z"
}
```

## 10. File uploads

Uploads use the separate files base URL currently configured in
`src/shared/api/client.ts`: `https://api.nabrahq.com/api`.

### POST `/files/upload`

Content type: `multipart/form-data`.

Form fields:

```text
File: binary file (required)
Folder: optional string
Name: optional string
Embedding.Enabled: optional "true" or "false"
```

Response:

```json
{
  "id": "file-123",
  "mimeType": "image/jpeg",
  "url": "https://cdn.example.com/file.jpg",
  "originalName": "menu.jpg",
  "sizeBytes": 183421
}
```

## 11. App version

### GET `/app/version`

Query parameters:

```text
platform=android&environment=production
```

Response:

```json
{
  "latestVersion": "1.2.0",
  "minimumVersion": "1.0.0",
  "downloadUrl": "https://example.com/downloads/yalla.apk"
}
```

## 12. Restaurant menu and cart

Restaurants are imported from Google Places and their menus are entered by Yalla staff; restaurants have
no access to the app. The data model is the one in ERD section 9 (`Restaurants`, `Menus`, `MenuItems`,
`MenuOptionGroups`, `MenuOptions`, `MenuItemDiscounts`, `Offers`, `Carts`, `CartItems`,
`CartItemOptions`, `Orders`, `OrderItems`, ...), used as provided.
In these APIs **all money is integer piastres** (the database stores EGP with 2 decimals; the backend
converts). The app never calculates a price, discount, or total: it shows what the backend sends.
`restaurantId` is the `id` from `GET /stores/{storeId}` for a store with `category: "restaurants"`;
the backend uses that id to resolve the restaurant's menu and cart. A menu order is created as a
normal `STORE_DELIVERY` order for dispatch (ERD section 8).

### GET `/restaurants/{restaurantId}/menu`

```json
{
  "restaurantId": "f3c1d2e0-7a6b-4c1d-9e2f-0a1b2c3d4e5f",
  "categories": [
    {
      "id": "cat_1",
      "name": "كشري",
      "description": null,
      "items": [
        {
          "id": "item_1",
          "name": "كشري وسط",
          "description": "عدس وأرز ومكرونة وحمص وصلصة ودقة",
          "imageUrl": null,
          "pricePiastres": 4500,
          "isAvailable": true,
          "optionGroups": [
            {
              "id": "group_size",
              "name": "الحجم",
              "selectionType": "SINGLE",
              "isRequired": true,
              "minSelect": 1,
              "maxSelect": 1,
              "options": [
                {
                  "id": "option_medium",
                  "name": "وسط",
                  "priceDeltaPiastres": 0,
                  "isDefault": true,
                  "isAvailable": true
                },
                {
                  "id": "option_large",
                  "name": "كبير",
                  "priceDeltaPiastres": 1500,
                  "isDefault": false,
                  "isAvailable": true
                }
              ]
            },
            {
              "id": "group_extras",
              "name": "إضافات",
              "selectionType": "MULTIPLE",
              "isRequired": false,
              "minSelect": 0,
              "maxSelect": 3,
              "options": [
                {
                  "id": "option_extra_sauce",
                  "name": "صوص إضافي",
                  "priceDeltaPiastres": 500,
                  "isDefault": false,
                  "isAvailable": true
                }
              ]
            }
          ],
          "discount": {
            "type": "PERCENTAGE",
            "value": 10,
            "discountedPricePiastres": 4050,
            "endsAt": "2026-12-05T21:00:00Z"
          }
        }
      ]
    }
  ],
  "offers": [
    {
      "id": "offer_1",
      "name": "اشتري واحد والتاني هدية",
      "description": "على كشري وسط",
      "offerType": "BUY_ONE_GET_ONE",
      "endsAt": null,
      "items": [
        { "menuItemId": "item_1", "quantity": 1, "role": "QUALIFYING" },
        { "menuItemId": "item_1", "quantity": 1, "role": "REWARD" }
      ]
    }
  ],
  "updatedAt": "2026-11-29T09:00:00Z"
}
```

- Categories come from the restaurant's active menus, in display order, and items in display order.
- `discount` is `null` when the item has no active discount. `type` is `PERCENTAGE` (`value` is the
  percent, 10 = 10%) or `FIXED_AMOUNT` (`value` is piastres). `discountedPricePiastres` is the price
  with that discount, computed by the backend. Only discounts that are active and in date are returned.
- `offers` are the restaurant's active offers, for banners and "offer" badges. `offerType` is
  `BUY_ONE_GET_ONE | BUY_X_GET_Y | PERCENTAGE | FIXED_AMOUNT | BUNDLE`. The actual discount is
  calculated in the cart, not in the app.
- `optionGroups` describes item customizations. Each option's `priceDeltaPiastres` is its price
  adjustment; `isDefault` marks a preselected option and `isAvailable: false` options cannot be
  selected. `selectionType` is `SINGLE` or `MULTIPLE`; selections must satisfy `minSelect` and
  `maxSelect`, and required groups must have at least one selection. Items without customizations
  return `optionGroups: []`. The backend validates selections and returns the final item price;
  the app does not calculate prices from option deltas.
- An item that is out of stock has `isAvailable: false` and is shown dimmed. `404` when the
  restaurant has no menu.

### GET `/restaurants/{restaurantId}/cart`

The passenger's cart for this restaurant (one cart per passenger and restaurant), or
`{ "cart": null }`. Cart reads and item mutations return an envelope of `{ "cart": Cart | null }`,
including when deleting the last item. Clearing the cart returns `204 No Content`.

```json
{
  "cart": {
    "id": "cart_1",
    "restaurantId": "f3c1d2e0-7a6b-4c1d-9e2f-0a1b2c3d4e5f",
    "items": [
      {
        "id": "ci_1",
        "menuItemId": "item_1",
        "name": "كشري وسط",
        "imageUrl": null,
        "options": [
          {
            "menuOptionId": "option_medium",
            "groupName": "الحجم",
            "name": "وسط",
            "priceDeltaPiastres": 0
          }
        ],
        "quantity": 2,
        "notes": "من غير بصل مقلي",
        "unitPricePiastres": 4500,
        "lineSubtotalPiastres": 9000,
        "lineDiscountPiastres": 900,
        "lineTotalPiastres": 8100,
        "issue": null
      }
    ],
    "appliedOffers": [
      { "offerId": "offer_2", "name": "خصم ١٠٪ على الكشري", "discountPiastres": 900 }
    ],
    "itemsSubtotalPiastres": 9000,
    "discountTotalPiastres": 900,
    "itemsTotalPiastres": 8100,
    "canCheckout": true,
    "updatedAt": "2026-11-29T09:10:00Z"
  }
}
```

- `options` lists the selected menu options with display-name and price-delta snapshots.
  `unitPricePiastres` is the final menu-item price including selected option deltas. The app displays
  this backend-provided price and does not calculate it. `lineDiscountPiastres` is everything taken
  off that line (item discount and offers), for all its units. `lineTotalPiastres` = subtotal -
  discount.
- `issue` on a line is `null` or `ITEM_UNAVAILABLE` (out of stock or removed from the menu).
  `canCheckout` is `false` while any line has an issue.
- Prices, discounts, and offers are recomputed from the current menu on every read. An empty cart
  returns `{ "cart": null }`.

### POST `/restaurants/{restaurantId}/cart/items`

```json
{
  "menuItemId": "item_1",
  "menuOptionIds": ["option_medium", "option_extra_sauce"],
  "quantity": 2,
  "notes": "من غير بصل مقلي"
}
```

Returns `{ "cart": Cart }`. A menu item appears once in a cart per selection: adding it again
increases quantity only when its selected option IDs match (order-insensitively); a different
selection creates a separate cart line. `menuOptionIds` is the selected configuration; omit it when
there are no options selected. The backend validates required groups, selection limits, and option
availability. Adding the same configuration increases its quantity (and replaces the note if one is
sent). The requested quantity and resulting quantity must each be 1 to 20. Errors: `409
ITEM_UNAVAILABLE`; `400 INVALID_MENU_OPTIONS` for invalid selections; `404` if the menu item is not
on this restaurant's menu.

### PATCH `/cart-items/{cartItemId}`

Body: `quantity` (1 to 20), `notes`, and/or `menuOptionIds` to replace the line's selected options.
The backend validates the new selection and reprices the cart. Returns `{ "cart": Cart }`.

### DELETE `/cart-items/{cartItemId}`

Returns `{ "cart": Cart }`, or `{ "cart": null }` when it was the last line.

### DELETE `/restaurants/{restaurantId}/cart`

Empties the cart. Returns `204 No Content`.

### GET `/restaurants/{restaurantId}/cart/quote`

Query: `destLat`, `destLng`.

```json
{
  "itemsSubtotalPiastres": 19000,
  "discountTotalPiastres": 1900,
  "itemsTotalPiastres": 17100,
  "deliveryFeePiastres": 2500,
  "freeDelivery": false,
  "totalPiastres": 19600,
  "etaMin": 25,
  "etaMax": 35,
  "distanceMeters": 2100,
  "canCheckout": true
}
```

`totalPiastres` is what the passenger pays the captain in cash: items after discounts plus delivery.
The delivery fee follows the same rule as `GET /orders/quote` (store delivery). `404 CART_EMPTY` when
there is no cart.

Menu checkout uses the single `POST /orders` endpoint defined in section 3. Its request payload,
price-change behavior, and error codes are documented with the other order variants there.

### POST `/orders/{orderId}/reorder`

Rebuilds the cart from a past menu order using today's menu. Returns the cart object plus
`unavailable`: a list of `{ "name": "...", "reason": "ITEM_UNAVAILABLE" }` for items that could not be added.

### Decisions and open questions

Decided: the captain still pays the restaurant and uploads the receipt; there is no restaurant
confirmation; a cart expires after 24 hours; there is no minimum order; sizes and customizations are
represented by menu option groups and options.
Still open (ERD decisions 10, 13, 14, 15): who absorbs a receipt difference, who funds discounts, the
offer rules, and the `OrderStatus` values.
