# FoodMitra Admin — Frontend

React 19 + Vite admin panel for FoodMitra, connecting to the same standalone
Node.js + Express + Prisma + PostgreSQL backend (`http://localhost:3000/api`)
used by the user-side and vendor-side apps.

## Stack

- React 19 + Vite
- React Router DOM (routing + protected routes)
- TanStack React Query (server state, caching, mutations)
- Axios (JWT `admin_token` + auto-refresh interceptor)
- Tailwind CSS v4
- Lucide React icons, Framer Motion, React Hot Toast
- Recharts (dashboard + reports charts)

## Project layout

```
src/
  api/
    axios.js     Axios instance — attaches Bearer admin_token, auto-refreshes on 401
    hooks.js     React Query hooks for every /admin/* endpoint
  contexts/
    AuthContext.jsx   Admin session state (login/logout, isAuthenticated)
  components/
    ProtectedRoute.jsx  Redirects to /login when not authenticated
    Common.jsx           Shared LoadingState/ErrorState/EmptyState/StatusBadge/Card
    VendorTable.jsx       Shared vendor list table
  layouts/
    AdminLayout.jsx       Sidebar + topbar, wraps <Outlet/>
  pages/
    LoginPage, DashboardPage, ReportsPage, TransactionsPage,
    SupportPage, SettingsPage
    vendors/  VendorsPage, VendorDetailPage, VerificationRequestsPage,
              ApprovedVendorsPage, RejectedVendorsPage
    users/    UsersPage, UserDetailPage
    orders/   OrdersPage, OrderDetailPage
  App.jsx        Route definitions
  main.jsx       Entry point
API_CONTRACT.md  Exact backend endpoint contract (read this before wiring the backend)
```

## Priority flow this app is built around

**Vendor registers (vendor-side app) → shows up here as PENDING → admin
approves/rejects (this app) → vendor can log in (vendor-side app).**

See `API_CONTRACT.md` section 1 for the exact request/response shapes both
apps rely on — match that on the backend and the whole loop works without
touching any frontend code.

## Setup

```bash
npm install
cp .env.example .env      # set VITE_API_URL if your backend isn't on :3000

npm run dev                # http://localhost:5174
```

```bash
npm run build               # production build to dist/
npm run preview             # serve the production build locally
```

## Auth flow

- Real login only — no demo/preview auto-login. `AuthProvider` reads
  `admin_token` / `admin_user` from `localStorage` on load.
- `POST /api/admin/auth/login` stores `admin_token`, `admin_refresh_token`,
  `admin_user`.
- Every request attaches `Authorization: Bearer <admin_token>` automatically.
- On `401`, the response interceptor calls `POST /api/admin/auth/refresh`;
  if that fails, storage is cleared and the browser goes to `/login`.
- Logout calls `POST /api/admin/auth/logout`, clears storage, and navigates
  to `/login`.

## Routes

| Path | Page |
|---|---|
| `/login` | Admin login |
| `/admin/dashboard` | Platform stats + revenue chart |
| `/admin/vendors` | All vendors (filter tabs) |
| `/admin/vendors/:id` | KYC detail + Approve/Reject/Suspend |
| `/admin/verification-requests` | Pending vendors only |
| `/admin/approved-vendors` | Approved vendors only |
| `/admin/rejected-vendors` | Rejected vendors only |
| `/admin/users` | Customers list + block/unblock |
| `/admin/users/:id` | Customer detail + order history |
| `/admin/orders` | Platform-wide orders |
| `/admin/orders/:id` | Order detail |
| `/admin/reports` | Revenue + vendor performance charts |
| `/admin/transactions` | Payment transactions + payout approval |
| `/admin/support` | Support tickets |
| `/admin/settings` | Admin profile + password |

## Notes

- This replaces the old mock admin preview that used to live inside the
  vendor-side app (`src/mock/vendorStore.js`, `src/pages/admin/*`) — those
  files have been removed from `vendor-side` since this standalone app is
  now the single real admin surface, wired to the actual backend instead of
  `localStorage`.
- `vendor-side/src/components/SignupWizard.jsx` and `LoginView.jsx` were
  updated to call the real `/auth/signup` (multipart, with KYC documents)
  and `/auth/login` endpoints instead of the mock store.
