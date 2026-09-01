# FoodMitra Partner (Delivery App)

React Native + Expo app for FoodMitra delivery partners — login, available/active
orders, order detail with status updates, earnings, and profile. Built to match
the "Move food. Move forward." branding from the Emergent preview.

## Setup

```bash
npm install
cp .env.example .env
# edit .env and set EXPO_PUBLIC_API_BASE_URL to your FoodMitra backend
npx expo start
```

Scan the QR code with Expo Go (same as the Emergent preview) or run
`npx expo start --android` / `--ios`.

## Connecting to your FoodMitra backend

All API calls go through `src/api/client.js` (axios instance with an auth
token interceptor) and the endpoint map in `src/constants/config.js`.

The endpoints in `ENDPOINTS` are **placeholders** under a `/delivery/...`
namespace, following the same pattern your customer/vendor apps likely use.
**You need to check them against your actual Express routes** (or add these
routes to your Prisma/Express backend if they don't exist yet) and adjust:

- `POST /delivery/auth/login` — email + password → `{ token, partner }`
- `POST /delivery/auth/send-otp`, `POST /delivery/auth/verify-otp`
- `GET  /delivery/profile/me` — current partner profile
- `PATCH /delivery/profile/availability` — online/offline toggle
- `POST /delivery/profile/location` — live location ping
- `GET  /delivery/orders/available` — orders partner can accept
- `GET  /delivery/orders/active` / `GET /delivery/orders/history`
- `GET  /delivery/orders/:id`
- `POST /delivery/orders/:id/accept`
- `PATCH /delivery/orders/:id/status` — body: `{ status }`
- `GET  /delivery/earnings/summary` — `{ today, week, month, todayDeliveries }`
- `GET  /delivery/earnings/history` — array of `{ label, amount, deliveries }`

If your backend already exposes these under different paths/shapes, just
edit `src/constants/config.js` (paths) and the small `.then` mappings in
each `src/api/*.js` file (response shape) — no other file needs to change.

## Project structure

```
App.js
src/
  api/            axios client + one file per resource (auth, orders, earnings, profile)
  context/        AuthContext (session, login/logout, OTP flow)
  navigation/     Auth stack (Login/OTP/Signup) + Main tabs (Home/Orders/Earnings/Profile)
  screens/        one folder per feature area
  components/     Button, TextField, OrderCard, StatusBadge, EarningsSummaryCard
  theme/          colors.js, typography.js (dark theme, orange brand accent)
  constants/      config.js (API base URL + endpoint map)
```

## Notes

- Auth token is stored with AsyncStorage and attached to every request automatically.
- `OrderDetailScreen` walks a delivery through accepted → picked_up → in_transit → delivered.
- Signup screen posts to `/delivery/auth/register` — wire up document upload
  (vehicle RC, license, etc.) separately if your backend needs it.
- Swap `expo-secure-store` in for AsyncStorage if you want the token encrypted at rest.
