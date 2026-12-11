You are working on the **Yalla Passenger mobile app**, a React Native + Expo application.

The project structure, API client, React Query setup, navigation/router, and required dependencies have already been created. **Do not recreate the project, replace the architecture, or install dependencies unless absolutely necessary. First inspect the existing codebase and follow its established patterns.**

Your task is to implement the **complete authentication, passenger onboarding, and permission-granting flow** for the passenger app.

## 1. Important Product Context

This is the **Passenger app only**.

There must be **NO account-type selection screen**.

The app is specifically for passengers, so signup automatically creates a `PASSENGER` account.

The backend has a shared authentication system, but this mobile application should only expose passenger functionality.

The app uses:

- React Native
- Expo
- TypeScript
- Expo Router
- React Query
- Zustand where appropriate
- SecureStore for authentication/session persistence
- RTL Arabic UI
- Android-first development, but iOS must also be handled correctly
- REST API for authentication
- SignalR will be added later; do not implement realtime functionality in this task.

---

# 2. Visual Design

Use this design system consistently throughout the auth/onboarding flow.

### Colors

```text
Primary / Terracotta: #E8754F
Secondary / Teal:     #3D8078
Text / Charcoal:      #1F2933
Surface / Sand:       #E8E1D5
Background / Ivory:   #F5F1E8
White:                #FFFFFF
```

The design should feel:

- calm
- friendly
- modern
- trustworthy
- minimal
- suitable for a transportation app
- not visually cluttered

Do NOT overuse the terracotta color.

Use the ivory background for most screens and terracotta primarily for primary CTAs, important active states, and small accents.

Use teal for secondary visual accents/status elements.

### Components

Buttons:

- Primary buttons:
  - solid terracotta
  - white bold text
  - full width
  - rounded/pill shape
  - approximately 16px corner radius or pill-style where appropriate

- Secondary buttons:
  - outlined or sand background
  - charcoal text

Inputs:

- ivory/sand-compatible surfaces
- clear borders
- 16px radius
- comfortable touch targets
- Arabic text alignment
- clear focused state

Cards:

- Sand surface
- 16px radius
- minimal shadow/elevation
- avoid excessive cards

Typography:

- Prefer the existing project font setup.
- If a font already exists, use it.
- Otherwise use Inter/Poppins-compatible styling.
- Bold headings
- Regular body text
- Good Arabic readability

Safe areas and status bars must be handled correctly on both Android and iOS.

---

# 3. Language and RTL

The entire UI must be **Arabic**.

Use Arabic labels, messages, buttons, errors, onboarding copy, etc.

The application should properly support:

```text
direction: RTL
```

Do not simply translate English UI text mechanically.

Use natural Egyptian/Modern Standard Arabic suitable for a transportation application.

Examples:

```text
تسجيل الدخول
إنشاء حساب
رقم الهاتف
أدخل رقم هاتفك
إرسال رمز التحقق
رمز التحقق
تأكيد
إعادة إرسال الرمز
لم يتم العثور على الحساب
حدث خطأ ما
المتابعة
السماح
ليس الآن
أكمل بياناتك
الاسم بالكامل
البريد الإلكتروني
```

Keep wording concise and friendly.

---

# 4. Authentication Architecture

Use the existing API client.

Do NOT create a second API client.

Use React Query for server mutations/queries.

Use the existing Zustand setup for client-side auth/session state if that is how the project is already structured.

Authentication tokens/session information must be persisted securely using the existing SecureStore setup.

Never store access tokens or refresh tokens in AsyncStorage.

---

# 5. Backend Authentication API

The backend authentication API is structured as follows.

## Request signup OTP

```http
POST /auth/signup
```

Request:

```json
{
  "phoneNumber": "+2010XXXXXXXX",
  "accountType": "PASSENGER"
}
```

Response contains something equivalent to:

```json
{
  "verificationId": "...",
  "expiresAt": "..."
}
```

The actual API client/types should follow the project's existing conventions.

---

## Verify signup OTP

```http
POST /auth/signup/verify-otp
```

Request:

```json
{
  "verificationId": "...",
  "phoneNumber": "+2010XXXXXXXX",
  "code": "123456",
  "accountType": "PASSENGER",
  "device": {
    "...": "use existing device model if already defined"
  }
}
```

Response contains authentication token information and something equivalent to:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "requiresProfileCompletion": true,
  "user": {
    "...": "..."
  }
}
```

---

## Login request OTP

```http
POST /auth/login
```

Request:

```json
{
  "phoneNumber": "+2010XXXXXXXX"
}
```

---

## Login verify OTP

```http
POST /auth/login/verify-otp
```

Request:

```json
{
  "verificationId": "...",
  "phoneNumber": "+2010XXXXXXXX",
  "code": "123456",
  "device": {
    "...": "use existing device model if already defined"
  }
}
```

---

## Refresh token

```http
POST /auth/refresh
```

Request:

```json
{
  "refreshToken": "..."
}
```

The client should automatically refresh expired access tokens according to the existing API-client architecture.

If the project already has an interceptor/token-refresh mechanism, extend it rather than creating another one.

---

## Get current user

```http
GET /auth/me
```

This should be used when restoring an authenticated session if necessary.

---

## Complete passenger profile

```http
POST /auth/complete-profile
```

Request:

```json
{
  "fullName": "...",
  "email": "..."
}
```

Email may be optional depending on the backend validation.

---

# 6. Authentication Flow

Implement this exact conceptual flow.

### Existing user

```text
App launch
    ↓
Restore session
    ↓
Valid authenticated session?
    ↓
   YES
    ↓
GET /auth/me
    ↓
Profile complete?
   ↓
YES
   ↓
Passenger Home
```

### New user

```text
Welcome
   ↓
Continue
   ↓
Enter phone number
   ↓
Request OTP
   ↓
OTP verification
   ↓
Create PASSENGER account
   ↓
Profile onboarding
   ↓
Permissions
   ↓
Passenger Home
```

### Existing user with incomplete profile

```text
Login
  ↓
OTP verification
  ↓
requiresProfileCompletion = true
  ↓
Profile completion
  ↓
Permissions
  ↓
Home
```

Do not send an authenticated user back to signup.

Do not show account type selection.

---

# 7. Screens to Implement

Implement the following screens/routes using the existing Expo Router structure.

Use appropriate route grouping based on the existing project architecture.

## A. Welcome Screen

Purpose:

Introduce the passenger app.

Content:

- Yalla branding/logo
- Short Arabic value proposition
- Primary CTA: `ابدأ الآن`
- Secondary CTA: `لديك حساب؟ تسجيل الدخول`

Keep it minimal.

Do not create a large marketing page.

---

## B. Phone Number Screen

Arabic UI.

Example:

```text
أهلاً بيك 👋

ادخل رقم موبايلك علشان نبدأ

رقم الهاتف
+20 | 10XXXXXXXX

[ متابعة ]
```

Use a proper phone input.

Requirements:

- Egyptian phone number support
- normalize phone number before sending to API
- validate format
- prevent invalid submission
- loading state
- API error handling
- keyboard handling
- RTL-compatible layout

For signup, call:

```text
POST /auth/signup/request-otp
```

For login, call:

```text
POST /auth/login/request-otp
```

Do not duplicate phone-input logic between login and signup if a reusable component/hook can handle it cleanly.

---

# 8. OTP Verification Screen

Arabic UI.

Example:

```text
أدخل رمز التحقق

بعتنالك رمز مكون من 6 أرقام على
010 XXXXXXXX

[ _ ][ _ ][ _ ][ _ ][ _ ][ _ ]

إعادة إرسال الرمز

[ تأكيد ]
```

Requirements:

- 6-digit OTP
- auto-focus
- numeric keyboard
- paste support if practical
- countdown before resend
- resend OTP
- loading state
- invalid OTP error
- expired OTP handling
- preserve verificationId and phone number
- prevent duplicate requests
- automatically continue when all digits are entered if this fits the existing UX

Use the appropriate mutation from React Query.

After successful verification:

### Signup:

Store authentication/session securely.

Then check:

```text
requiresProfileCompletion
```

If true → profile onboarding.

If false → continue to permissions/home depending on existing user state.

### Login:

Same logic.

---

# 9. Profile Completion Screen

This is a passenger-specific onboarding screen.

Arabic:

```text
خلينا نتعرف عليك

الاسم بالكامل

[ أدخل اسمك ]

البريد الإلكتروني
اختياري

[ متابعة ]
```

Fields:

```text
fullName
email
```

Validation:

- full name required
- reasonable minimum length
- email optional
- validate email only when entered

Call:

```http
POST /auth/complete-profile
```

After successful completion:

→ Permission onboarding.

Do not ask for unnecessary information.

Do not ask for vehicle information.

Do not ask whether the user is a passenger or captain.

---

# 10. Permission Onboarding

Implement permission requests in a clean sequence.

For a passenger transportation app, prepare the following permission flow:

### Location

Explain why location is needed before requesting it.

Arabic example:

```text
خلينا نعرف مكانك 📍

موقعك بيساعدنا نحدد نقطة الركوب
ونعرضلك السائقين القريبين منك.

[ السماح بالموقع ]
[ ليس الآن ]
```

Use the appropriate Expo location API already installed/configured in the project.

Important:

- Request foreground location only initially.
- Do NOT request background location during initial onboarding.
- Handle:
  - granted
  - denied
  - blocked/restricted
  - unavailable
- Do not repeatedly show the native permission dialog if the OS will not show it again.
- If denied, allow the user to continue.
- Store only the permission/onboarding state that is appropriate; the OS remains the source of truth for actual permission status.

---

# 11. Notifications Permission

Ask for push notification permission after location or at the appropriate onboarding point.

Arabic example:

```text
خليك على اطلاع 🔔

هنبعتلك إشعارات مهمة عن رحلتك،
زي قبول السائق ووصوله.

[ تفعيل الإشعارات ]
[ ليس الآن ]
```

Use the existing Expo notifications setup if already installed.

Handle:

- granted
- denied
- unavailable
- user skipping

Do not block account creation if notification permission is denied.

---

# 12. Permission Architecture

Create reusable permission utilities/hooks rather than putting all permission logic directly inside screens.

For example, if compatible with the existing architecture:

```text
permissions/
  location.ts
  notifications.ts
  usePermissions.ts
```

Or follow the project's existing feature structure.

Expose clean functions such as:

```ts
requestLocationPermission();
getLocationPermissionStatus();
requestNotificationPermission();
getNotificationPermissionStatus();
```

Do not create unnecessary abstractions if the existing project already has a better pattern.

---

# 13. Onboarding Completion

After authentication, profile completion, and permission onboarding:

Navigate to the passenger home screen.

The onboarding flow must not appear again unnecessarily.

On app restart:

```text
App launch
   ↓
Restore auth session
   ↓
Check user
   ↓
Check profile completion
   ↓
Check onboarding state
   ↓
Home
```

Do not rely only on navigation state to determine whether onboarding is complete.

Keep the minimum required local state in persistent storage if necessary.

---

# 14. Auth State

Create/extend a central auth state.

It should represent states similar to:

```ts
type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated';
```

And maintain:

```ts
user;
accessToken;
refreshToken;
```

Do not duplicate auth state across individual screens.

The refresh token must never be exposed through UI state unnecessarily.

---

# 15. Route Protection

Implement route protection.

Conceptually:

```text
Public routes
  /
  /login
  /signup
  /verify-otp

Authenticated onboarding routes
  /onboarding/profile
  /onboarding/permissions

Protected app routes
  /(app)/*
```

If the project uses a different Expo Router structure, adapt to the existing structure instead of forcing this exact folder layout.

Unauthenticated users must not access protected passenger screens.

Authenticated users with incomplete onboarding must not be sent directly to Home.

---

# 16. Loading and Error UX

Every network mutation needs proper states.

Do not leave the UI frozen.

Implement:

- loading indicators
- disabled buttons during submission
- API error messages
- retry where appropriate
- network failure handling
- OTP expiration handling
- invalid OTP handling
- session expiration handling

Use Arabic messages.

Avoid exposing raw backend exception messages to users.

For example:

```text
حدث خطأ، حاول مرة أخرى.
```

or:

```text
رمز التحقق غير صحيح.
```

or:

```text
انتهت صلاحية الرمز. اطلب رمزًا جديدًا.
```

---

# 17. Phone Number Handling

Create one consistent normalization/validation strategy.

Egyptian numbers may be entered as:

```text
01012345678
```

or:

```text
+201012345678
```

Normalize them to the backend's expected format before API requests.

Do not allow multiple representations of the same phone number to accidentally create different client-side states.

Keep the raw display format separate from the normalized API value if necessary.

---

# 18. React Query

Use React Query correctly.

Create mutations/hooks for:

```text
requestSignupOtp
verifySignupOtp
requestLoginOtp
verifyLoginOtp
completeProfile
getCurrentUser
refreshAuthTokens
```

Follow the project's existing query key and API conventions.

Do not manually manage server state with Zustand if React Query is already responsible for it.

Zustand should primarily handle client/session/UI state where appropriate.

---

# 19. API Error Handling

Use the existing API client's error format.

Do not invent a second HTTP/error abstraction.

If the backend returns validation errors, map them to user-friendly Arabic messages.

The UI should never display something like:

```text
AxiosError: Request failed with status code 400
```

---

# 20. Security Requirements

Important:

- Never store tokens in AsyncStorage.
- Use SecureStore for sensitive session credentials.
- Never log access tokens or refresh tokens.
- Never log OTP codes.
- Never log full authorization headers.
- Do not put secrets in the React Native bundle.
- Do not trust client-side role/account information for authorization.
- Backend remains authoritative for authentication and permissions.

---

# 21. Device Information

If the backend expects a `device` object during OTP verification, create a small reusable device-info utility using the dependencies already installed.

Include only information actually required by the backend.

Do not collect unnecessary device information.

---

# 22. Navigation Behavior

Prevent users from going backward into inappropriate authentication states.

Examples:

After successful OTP verification:

```text
OTP → Profile
```

The user should not be able to press back and return to the phone signup screen as if signup had not happened.

After completing onboarding:

```text
Permissions → Home
```

Reset/replace navigation history appropriately.

However, do not blindly use `replace()` everywhere. Follow the existing Expo Router navigation architecture.

---

# 23. Components

Create reusable components where appropriate, for example:

```text
PhoneInput
OtpInput
PrimaryButton
SecondaryButton
AppInput
ScreenContainer
PermissionCard
LoadingScreen
```

But first inspect whether equivalent components already exist.

Do not duplicate components that already exist.

Keep components small and focused.

---

# 24. Accessibility

Make the flow accessible:

- sufficient text contrast
- readable font sizes
- large touch targets
- proper accessibility labels
- keyboard navigation where relevant
- screen reader-friendly controls
- do not rely only on color to communicate state

---

# 25. Arabic RTL Details

Make sure RTL works correctly for:

- text inputs
- phone input
- OTP input
- buttons
- icons
- back navigation
- chevrons
- spacing
- cards
- permission illustrations

Be careful with phone numbers because phone numbers are naturally displayed in LTR contexts even inside an RTL application.

Do not blindly apply RTL to numeric/phone values.

---

# 26. Do NOT Implement Yet

Do NOT implement:

- Captain authentication
- Captain onboarding
- Captain documents
- Captain vehicle registration
- Ride creation
- Captain assignment
- Maps
- Mapbox
- SignalR
- Live captain tracking
- Payments
- Wallets
- Chat
- Delivery flow
- Admin functionality

This task is specifically:

**Passenger authentication + passenger onboarding + permissions.**

---

# 27. Implementation Process

Before writing code:

1. Inspect the existing folder structure.
2. Inspect the existing Expo Router configuration.
3. Inspect the API client.
4. Inspect React Query configuration.
5. Inspect Zustand stores.
6. Inspect SecureStore/session utilities.
7. Inspect existing UI components/theme.
8. Inspect existing permissions/dependencies.
9. Reuse existing patterns wherever possible.

Then implement the feature incrementally.

Do not rewrite existing infrastructure just to fit this prompt.

---

# 28. Code Quality Requirements

Use:

- strict TypeScript
- typed API request/response models
- reusable hooks
- React Query mutations/queries
- clean separation between UI, API, and state
- no `any` unless absolutely unavoidable
- no duplicated authentication logic
- no hardcoded API URLs
- no secrets in source code

Keep the implementation production-oriented.

Do not create fake API responses or mock authentication unless the existing project explicitly uses mocks.

If an API contract is missing or ambiguous, inspect the existing API types/client first. If it is still genuinely impossible to determine, isolate the uncertainty in a typed adapter rather than scattering assumptions throughout the app.

---

# 29. Final Deliverable

After implementation, provide a concise summary containing:

1. Files created.
2. Files modified.
3. Authentication flow implemented.
4. Onboarding flow implemented.
5. Permissions implemented.
6. Any assumptions made about the existing API.
7. Any TODOs that require backend confirmation.
8. Any commands needed to run/test the app.

Also verify that:

- TypeScript compiles.
- No obvious lint errors were introduced.
- Expo Router routes resolve correctly.
- Auth state survives app restart.
- Tokens are stored securely.
- RTL is correctly applied.
- Permission flows work on Android and are implemented safely for iOS.
- The user can complete the entire flow from fresh install → phone → OTP → profile → permissions → passenger home.

**Most important:** do not redesign the existing project architecture. Inspect first, then integrate the implementation into what already exists.
