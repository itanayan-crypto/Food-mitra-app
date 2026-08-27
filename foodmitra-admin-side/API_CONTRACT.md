# FoodMitra Admin — Backend API Contract

This document is for whoever builds/extends the Node.js + Express + Prisma +
PostgreSQL backend. All three frontends (`user-side`, `vendor-side`,
`foodmitra-admin`) already call these exact paths — matching this contract
means zero frontend changes are needed when you wire the backend.

Base URL: `http://localhost:3000/api` (override via `VITE_API_URL` in each
app's `.env`).

Every response follows the same envelope used across all three apps:
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "Human readable error" }
```

---

## 1. PRIORITY FLOW — Vendor registers → Admin approves → Vendor logs in

This is the flow to build first.

### Step 1 — Vendor registers
`POST /api/auth/signup` — **multipart/form-data** (called from
`vendor-side/src/components/SignupWizard.jsx`)

Text fields: `fullName, mobileNumber, email, password, businessName,
businessType, gstNumber, fssaiNumber, address, city, state, pincode,
accountHolderName, bankName, accountNumber, ifscCode, upiId(optional)`

File fields (one file each): `aadhaar, pan, gst, fssai, restaurantImage, menu`

Server must:
1. Hash the password.
2. Store uploaded files (disk/S3/Cloudinary — your choice) and save their
   URLs.
3. Insert a row into `vendors` with `status = 'PENDING'`.
4. Respond `201`:
   ```json
   { "success": true, "data": { "id": "VND-xxxx" } }
   ```

### Step 2 — Admin reviews & decides
`GET /api/admin/vendors?status=PENDING&search=` — list (called from
`foodmitra-admin`, `VerificationRequestsPage` / `VendorsPage`)
```json
{ "success": true, "data": { "items": [ { "id", "businessName", "fullName",
  "city", "status", "submittedAt" } ], "total": 12 } }
```

`GET /api/admin/vendors/:id` — full KYC detail (called from
`VendorDetailPage`)
```json
{ "success": true, "data": {
  "id", "fullName", "mobileNumber", "email", "address", "city", "state",
  "pincode", "businessName", "businessType", "gstNumber", "fssaiNumber",
  "submittedAt", "status",
  "documents": {
    "aadhaar": { "fileName": "aadhaar.jpg", "url": "https://..." },
    "pan": { "fileName": "pan.jpg", "url": "https://..." },
    "gst": { "..." }, "fssai": { "..." },
    "restaurantImage": { "..." }, "menu": { "..." }
  },
  "accountHolderName", "bankName", "accountNumber", "ifscCode", "upiId"
} }
```

`PATCH /api/admin/vendors/:id/status` — approve or reject (called on
clicking Approve/Reject in `VendorDetailPage`)
```json
// request
{ "status": "APPROVED" | "REJECTED", "remarks": "optional note" }
// response
{ "success": true, "data": { "id", "status" } }
```
Server must: update `vendors.status`, store `remarks` as
`rejection_reason` when status is `REJECTED`, and (recommended) email/SMS
the vendor.

`PATCH /api/admin/vendors/:id/suspend` — suspend an already-approved vendor
```json
{ "reason": "optional" }
```

### Step 3 — Vendor logs in
`POST /api/auth/login` (called from `vendor-side/src/components/LoginView.jsx`)
```json
// request
{ "email": "...", "password": "..." }
```
Server logic — **this is the part the frontend depends on exactly**:
- Wrong email/password → `401`, `{ "success": false, "message": "Invalid email or password" }`
- Correct password but `vendors.status = 'PENDING'` → `403`:
  ```json
  { "success": false, "message": "Account pending verification",
    "data": { "status": "PENDING" } }
  ```
- Correct password but `status = 'REJECTED'` → `403`:
  ```json
  { "success": false, "message": "Application rejected",
    "data": { "status": "REJECTED", "reason": "<rejection_reason>" } }
  ```
- Correct password and `status = 'APPROVED'` → `200`:
  ```json
  { "success": true, "data": {
    "accessToken": "...", "refreshToken": "...",
    "vendor": { "id", "restaurantId", "email", "name", "businessName", "status": "ACTIVE" }
  } }
  ```
- If `status = 'SUSPENDED'` → `403` with `{ "data": { "status": "SUSPENDED" } }`.

The vendor app's `LoginView.jsx` reads `err.response.data.data.status` to
show the Pending/Rejected banner — the `data.status` field on 403 responses
is required, not optional.

### Suggested PostgreSQL schema (Prisma-style)
```prisma
enum VendorStatus {
  PENDING
  APPROVED
  REJECTED
  SUSPENDED
}

model Vendor {
  id                String       @id @default(cuid())
  fullName          String
  mobileNumber      String
  email             String       @unique
  passwordHash      String
  businessName      String
  businessType      String
  gstNumber         String
  fssaiNumber       String
  address           String
  city              String
  state             String
  pincode           String
  accountHolderName String
  bankName          String
  accountNumber     String
  ifscCode          String
  upiId             String?
  status            VendorStatus @default(PENDING)
  rejectionReason   String?
  submittedAt       DateTime     @default(now())
  decidedAt         DateTime?
  decidedByAdminId  String?
  documents         VendorDocument[]
}

model VendorDocument {
  id       String @id @default(cuid())
  vendorId String
  vendor   Vendor @relation(fields: [vendorId], references: [id])
  type     String // aadhaar | pan | gst | fssai | restaurantImage | menu
  fileName String
  url      String
  uploadedAt DateTime @default(now())
}
```

---

## 2. Admin auth (separate from vendor auth)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/admin/auth/login` | `{email,password}` → `{accessToken, refreshToken, admin}` |
| POST | `/api/admin/auth/refresh` | `{refreshToken}` → `{accessToken}` |
| POST | `/api/admin/auth/logout` | `{refreshToken}` |
| GET | `/api/admin/profile` | current admin |
| PUT | `/api/admin/profile/update` | `{name,email,phone}` |
| PUT | `/api/admin/profile/change-password` | `{currentPassword,newPassword}` |

Suggested table:
```prisma
model AdminUser {
  id           String   @id @default(cuid())
  name         String
  email        String   @unique
  phone        String?
  passwordHash String
  role         String   @default("ADMIN") // ADMIN | SUPERADMIN
  createdAt    DateTime @default(now())
}
```
Admin JWTs and vendor/user JWTs should use **different secrets or a `role`
claim**, so a stolen vendor token can never call `/admin/*` routes.
Middleware: reject any `/admin/*` request whose JWT role isn't `ADMIN`.

---

## 3. Dashboard

`GET /api/admin/dashboard/stats`
```json
{ "success": true, "data": {
  "totalVendors": 42, "pendingVendors": 5, "totalUsers": 1200,
  "ordersToday": 87, "revenueToday": 45210, "activeOrders": 14,
  "revenueTrend": [ { "label": "Mon", "revenue": 12000 }, ... ],
  "recentOrders": [ { "id", "restaurantName", "totalAmount" } ],
  "latestVendorApplications": [ { "id", "businessName", "city", "status" } ]
} }
```

---

## 4. User (customer) management

Data source: the `users` table already used by the `user-side` app.

| Method | Path |
|---|---|
| GET | `/api/admin/users?search=&page=` → `{items:[{id,name,email,phone,city,totalOrders,blocked}], total}` |
| GET | `/api/admin/users/:id` → full profile + `recentOrders[]` |
| PATCH | `/api/admin/users/:id/block` → body `{blocked: boolean, reason}` |

Add to the existing `users` table: `blocked BOOLEAN DEFAULT false`,
`blocked_reason TEXT`.

---

## 5. Orders (platform-wide, admin read access across all vendors)

| Method | Path |
|---|---|
| GET | `/api/admin/orders?status=&search=&page=` → `{items:[{id,restaurantName,customerName,totalAmount,status,createdAt}], total}` |
| GET | `/api/admin/orders/:id` → full detail incl. `items[]`, `driverName`, `customerPhone` |

No new tables needed — reuses the existing `orders`/`order_items` tables
that `user-side` and `vendor-side` already write to; these are admin-scoped
read endpoints (no `restaurantId` filter).

---

## 6. Transactions / vendor payouts

| Method | Path |
|---|---|
| GET | `/api/admin/transactions?status=&page=` → `{items:[{id,vendorName,type,amount,status,createdAt}]}` |
| POST | `/api/admin/transactions/:id/approve-payout` |

---

## 7. Reports

| Method | Path |
|---|---|
| GET | `/api/admin/reports/platform?timeframe=weekly\|monthly\|yearly` → `{revenueByPeriod:[{label,revenue}]}` |
| GET | `/api/admin/reports/vendor-performance` → `[{id,businessName,totalOrders,totalRevenue,avgRating}]` |

---

## 8. Support tickets

| Method | Path |
|---|---|
| GET | `/api/admin/support/tickets?status=` → `{items:[{id,subject,raisedBy,message,status,createdAt}]}` |
| PATCH | `/api/admin/support/tickets/:id/resolve` → body `{response}` |

---

## 9. Platform settings & notifications

| Method | Path |
|---|---|
| GET / PUT | `/api/admin/settings` |
| GET | `/api/admin/notifications` |
| PUT | `/api/admin/notifications/read-all` |

---

## Auth header on every request

All `foodmitra-admin` requests attach `Authorization: Bearer <admin_token>`
automatically (see `src/api/axios.js`). On `401`, it calls
`POST /api/admin/auth/refresh` once; if that also fails it clears storage
and redirects to `/login`. Mirror the same refresh contract you already use
for `vendor_refresh_token` / `fm_access_token`.
