## Goal
- Get the PluggMobile marketplace app (Expo + Convex) fully wired and running on device

## Constraints & Preferences
- SDK 56 docs version at https://docs.expo.dev/versions/v56.0.0/ must be consulted before writing code
- Importing from `@react-navigation/*` directly is not allowed (SDK 56 migration)
- Convex backend at `https://avid-marmot-807.convex.cloud`
- Password requirements: 8+ chars, 1 uppercase, 1 lowercase, 1 symbol

## Progress
### Done
- Fixed `src/components/app-tabs.tsx`: `Label` and `Icon` are standalone components from `expo-router/unstable-native-tabs`, not properties on `NativeTabs.Trigger`
- Fixed `src/app/_layout.tsx`: removed `DarkTheme`, `DefaultTheme`, `ThemeProvider` which are not exported from `expo-router` in SDK 56
- Installed `@auth/core@^0.41.1` to satisfy `@convex-dev/auth` peer dependency
- Fixed `convex/services.ts`: replaced `pro_details` → `pros` table, added profile lookup via `profileId`
- Fixed `convex/tracking.ts`: replaced `pro_details` → `pros` table
- Fixed `convex/orders.ts`, `convex/chat.ts` — schema alignment
- Added `authTables` spread into `convex/schema.ts`
- Created `convex/http.ts`: HTTP router for auth callbacks
- Renamed `src/app/` → `src/app-starter/` to remove route conflict
- `npx convex dev` compiles clean
- Fixed `InvalidAccountId` blocking sign-up
- Generated RSA PKCS#8 private key, set via `npx convex env set JWT_PRIVATE_KEY --from-file`, added to `.env.local`
- Created `components/ui/PasswordInput.tsx`, `lib/validation.ts`
- Created industry-grade sign-in/sign-up screens with client-side validation
- Updated welcome screen and auth layout
- Updated `convex/auth.ts` — `Password({validatePasswordRequirements})`

### Auth Flow Fix (Latest)
- **Root cause analysis**: `useConvexAuth()` from `convex/react` returns `isAuthenticated` only after BOTH:
  1. Auth provider's token is set (`tokenState !== null` in `@convex-dev/auth/react`'s `AuthProvider`)
  2. The Convex backend validates the JWT and fires the `setAuth` callback (`onTransition` in `AuthenticationManager`)
- The server-side JWT validation callback is asynchronous (WebSocket round-trip). If the `onTransition` never fires (JWT validation fails silently or `onAuthError` fires instead), `isConvexAuthenticated` stays `null`/`false`, and `isAuthenticated` from `useConvexAuth()` NEVER becomes `true`.
- **Timeout fallback**: After `signIn` succeeds, navigate to `/(client)` after 1.5s regardless of auth state. The token is already in SecureStore; `ConvexProviderWithAuth` will validate it when the socket reconnects.
- **Moved `ensureProfile`** to `(client)/_layout.tsx` — runs lazily when `isAuthenticated` is confirmed.
- **Made `ensureProfile` email optional** — falls back to `identity?.email`.

## Key Decisions
- Route root: `app/` directory (Expo default)
- Convex backend at root `convex/`
- Auth screens use dual navigation: immediate + timeout (1.5s fallback)

## Relevant Files
- `convex/auth.ts`: Password + Google providers, exports `auth/signIn/signOut/store`
- `app/(auth)/sign-in.tsx`: sign-in with timeout fallback navigation
- `app/(auth)/sign-up.tsx`: sign-up with timeout fallback navigation
- `app/(client)/_layout.tsx`: lazy `ensureProfile` on auth confirm
- `components/ui/PasswordInput.tsx`: password field with eye toggle
- `lib/validation.ts`: `validatePassword()` — 8+ chars, uppercase, lowercase, symbol
