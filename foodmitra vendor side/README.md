# Food Mitra Vendor Panel — Frontend

React 18 + Vite + TypeScript frontend for the Food Mitra vendor panel,
connecting to the standalone Node.js + Express + Prisma + PostgreSQL backend
(`http://localhost:3000/api`).

## Stack

- React 18 + Vite + TypeScript
- React Router DOM (routing + protected routes)
- TanStack React Query (server state, caching, mutations)
- Axios (with request/response interceptors for JWT + auto-refresh)
- React Hook Form + Zod (available for new/extended forms — see note below)
- Tailwind CSS v4
- Lucide React icons, Framer Motion, React Hot Toast
- Context API for auth state

## Project layout

```
src/
  api/
    axios.ts          Axios instance: attaches Bearer token, auto-refreshes on 401
    hooks.ts           React Query hooks for every backend endpoint (auth, orders,
                         products, categories, coupons, reviews, reports, payments,
                         settings, notifications, profile)
  contexts/
    AuthContext.tsx     Vendor session state (login/logout, isAuthenticated)
  components/
    ProtectedRoute.tsx  Redirects to "/" when not authenticated
    *View.tsx            Feature UI (Login, Signup, Dashboard, Orders, Products,
                         Categories, Coupons, Reviews, Reports, Payments,
                         Store Settings, Profile Settings)
  layouts/
    MainLayout.tsx       Sidebar + topbar + notifications panel, wraps <Outlet/>
  pages/
    *Page.tsx             Thin route-level wrappers that supply restaurantId /
                         navigation callbacks to each View
  types/
    api.ts                Shared TypeScript interfaces (Vendor, Order, Product, ...)
  App.tsx                 Route definitions
  main.tsx                Entry point (BrowserRouter, QueryClientProvider, Toaster)
```

## Routes

| Path | Page | Access |
|---|---|---|
| `/` | Login | Public (redirects to `/dashboard` if already signed in) |
| `/signup` | Signup | Public |
| `/dashboard` | Dashboard | Protected |
| `/orders` | Orders | Protected |
| `/products` | Products | Protected |
| `/categories` | Categories | Protected |
| `/coupons` | Coupons | Protected |
| `/reviews` | Reviews | Protected |
| `/reports` | Reports | Protected |
| `/payments` | Payments | Protected |
| `/store-settings` | Store Settings | Protected |
| `/profile-settings` | Profile Settings | Protected |

Protected routes are wrapped by `ProtectedRoute`, which checks `AuthContext`
and redirects unauthenticated users back to `/`.

## Auth flow

- On load, `AuthProvider` reads `vendor_token` / `vendor_user` from
  `localStorage`. If present, the vendor is considered signed in.
- `POST /api/auth/login` (via `useLogin`) stores `vendor_token`,
  `vendor_refresh_token`, and `vendor_user` in `localStorage`, then
  `LoginPage` syncs that into `AuthContext` and navigates to `/dashboard`.
- `POST /api/auth/signup` (via `useSignup`) redirects back to `/` (login) on
  success.
- Every request automatically attaches `Authorization: Bearer <vendor_token>`
  via an Axios request interceptor.
- On a `401`, the Axios response interceptor calls `POST /api/auth/refresh`
  with `vendor_refresh_token`; if that also fails, local session data is
  cleared and the browser is sent back to `/`.
- Logout calls `POST /api/auth/logout`, clears `localStorage`, resets
  `AuthContext`, and navigates to `/`.

## Setup

```bash
npm install
cp .env.example .env      # set VITE_API_URL if your backend isn't on :3000

npm run dev                # http://localhost:5173
```

Make sure the backend (Express + Prisma + PostgreSQL) is running at the URL
in `VITE_API_URL` (default `http://localhost:3000/api`) — this frontend only
talks to that API; there is no mock data or local database here.

```bash
npm run build               # type-checks + production build to dist/
npm run preview             # serve the production build locally
```

## Vendor onboarding wizard + Admin verification panel

This build adds the full vendor onboarding flow on top of the existing app:

- **5-step signup wizard** (`/signup`) — Personal Details → Business Details
  → Document Upload → Bank Details → Review & Register, matching the
  original single-step `SignupView` styling. Built with `src/components/SignupWizard.tsx`
  and the step components in `src/components/signup/`.
- **Login status states** (`/`) — after signing up, logging in shows a
  pending/rejected/approved banner depending on the admin's decision.
- **Admin panel** (`/admin`) — sidebar with Dashboard, Vendors, Verification
  Requests, Approved Vendors, Rejected Vendors, and placeholder sections for
  Reports/Transactions/Support/Settings. Vendor detail view
  (`/admin/vendors/:id`) shows tabs for Personal/Business/Documents/Bank plus
  an Approve/Reject action panel with remarks. Not auth-gated in this preview.

**Mock data layer:** there's no live backend in this environment, so vendor
applications created through the wizard and their verification status are
stored in `localStorage` via `src/mock/vendorStore.ts` (seeded with 5 sample
vendors matching the mockups on first load). `LoginView` checks this store
before falling back to the real `/auth/login` API, so any vendor not created
through the wizard still authenticates against your backend as before. When
you wire up a real backend, replace the `createApplication(...)` call in
`SignupWizard.tsx` and the `findByEmail(...)` check in `LoginView.tsx` with
real API calls (e.g. `POST /auth/signup` as multipart form data for the
documents, and an admin `/admin/vendors` REST API) — the UI and validation
logic won't need to change.

To try it end-to-end: register a new vendor at `/signup`, then open `/admin/verification-requests`
in another tab, approve or reject it, and log in again at `/` with the
credentials you just created to see the resulting status banner.

## Notes on the spec

- `LoginView` and `SignupView` are now built on **React Hook Form + Zod**
  (`src/utils/validationSchemas.ts`), with inline field errors, while
  keeping the exact original layout/styling/classes — no visual changes.
- The `DashboardView` list-rendering that previously used untyped `any`
  callbacks now maps into explicit local `RecentOrderRow[]` / `ReviewRow[]`
  types. Note the *raw* `/dashboard/stats` response itself isn't modeled as
  a dedicated `DashboardStats` interface in `types/api.ts` yet (the backend
  response shape is fairly ad hoc), so the initial `stats.recentOrders`/
  `stats.latestReviews` values are read as `any` before being mapped into
  the typed row shape — tightening that further means adding a
  `DashboardStats` interface once you've locked down the exact backend
  response contract.
- Dark mode utility classes aren't pre-built into every view; Tailwind is
  configured and ready, but each view currently ships a light theme only.
