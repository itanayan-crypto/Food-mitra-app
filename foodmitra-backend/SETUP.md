# FoodMitra Backend — Setup Guide

This backend powers all **3 modules**: the Customer (user-side) app, the Vendor app, and the Admin panel.

## 1. Install dependencies
```bash
cd foodmitra-backend
npm install
```

## 2. Configure environment
Edit `.env` (already present) and set your local Postgres connection string:
```
PORT=3000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/food_mitra?schema=public"
JWT_SECRET=foodmitra_super_secret_key
JWT_EXPIRES_IN=7d
```
Make sure the `food_mitra` database exists (or change the name) before migrating.

## 3. Run the database migration
```bash
npx prisma migrate dev --name init
```
This creates all tables (Vendor, Customer, Restaurant, Product, Order, Admin, etc.) from `prisma/schema.prisma`.

## 4. Seed data
```bash
npm run seed:admin   # creates admin@foodmitra.com / Admin@123
npm run seed:demo    # creates vendor@foodmitra.com / Vendor@123
                      # creates customer@foodmitra.com / Customer@123
                      # creates a demo restaurant ("Spice Villa") with 2 products
```

## 5. Start the server
```bash
npm run dev
# Server runs on http://localhost:3000
# Base API URL: http://localhost:3000/api
```

## 6. Test with Postman
Import both files (in the same folder as this guide, or wherever you were given them):
- `FoodMitra.postman_collection.json`
- `FoodMitra.postman_environment.json`

In Postman:
1. Select the **"FoodMitra Local"** environment (top-right dropdown).
2. Open **1. Vendor Module > Auth > Vendor Login** and hit Send — this auto-saves `vendor_access_token` and `restaurant_id`.
3. Open **2. Customer Module > Auth > Customer Login** and hit Send — this auto-saves `customer_access_token`.
4. Open **3. Admin Module > Auth > Admin Login** and hit Send — this auto-saves `admin_access_token`.
5. Now every other request in the collection will work out of the box (tokens/ids are injected automatically via environment variables).

### Suggested test flow
1. **Customer** → `List Restaurants` (public) → note a `product` id from the response.
2. **Customer** → `Create Order` (edit the `product_id` in the body if needed) → auto-saves `order_id`.
3. **Vendor** → `List Vendor Orders` / `Update Order Status` → move the order through `preparing` → `out_for_delivery` → `delivered`.
4. **Customer** → `Rate Order` on the same order.
5. **Vendor** → `List Reviews` to see the rating appear.
6. **Admin** → `List Vendors`, `Approve/Reject Vendor`, `Platform Report`, etc.

## How the 3 frontends connect
Each frontend's `src/api/axios.(js|ts)` reads a base URL from an env var. Point all three at:
```
VITE_API_URL=http://localhost:3000/api
```
(check each app's `.env` / `.env.example` — variable name may differ slightly per app; set it to the URL above and restart the frontend dev servers.)

## Notes on architecture
- **Auth**: JWT access tokens (7 day expiry) + DB-backed rotating refresh tokens, one shared `/api/auth/refresh` + `/api/auth/logout` for both vendor and customer; admin has its own `/api/admin/auth/*`.
- **Vendor onboarding**: `POST /api/auth/signup` (multipart, with KYC docs) creates a `PENDING` vendor + an empty `Restaurant` shell. An admin must call `PATCH /api/admin/vendors/:id/status` with `{status:"APPROVED"}` before the vendor can log in (the seeded demo vendor is pre-approved).
- **Orders**: `/api/orders` is shared — `POST` (create/cancel/rate) requires a customer token, `GET`/`PATCH status` require a vendor token.
- **Realtime**: `GET /api/sync/events` is a Server-Sent-Events stream the customer app can subscribe to for live order updates.
- **AI features** (`/api/gemini/chat`, `/api/gemini/generate`) are implemented as lightweight rule-based stand-ins (no external AI API key required) — swap in a real Gemini/Claude call later if needed.

## Known limitation
This backend was built and syntax-checked in a sandboxed environment without access to a live Postgres instance, so `prisma migrate` / end-to-end request testing could not be run here. Please run steps 2–5 above on your machine and report back if any request errors — happy to fix quickly.
