# FoodMitra — Phase 4 Fixes Changelog

Covers issues #4, #5, #16, and the full "Backend Infra / Production-
Readiness Gaps" table from `FoodMitra_Issues_Analysis.md`. This bundle
assumes Phase 1–3 are already applied. Apply by overwriting the matching
paths in your project; a few files here are new at the **project root**
(not inside any of the four app folders) — see the file tree at the
bottom.

## How to apply
Same as previous phases: each file below keeps its original relative path.
Root-level files (`docker-compose.yml`, `.env.example`,
`.github/workflows/ci.yml`) go directly in your repo root, one level above
the four app folders.

---

## #4 — Admin refresh-token flow was broken end-to-end
**Changed:** `foodmitra-admin-side/src/api/hooks.js`

`useAdminLogin`'s `onSuccess` now also saves `data.refreshToken` to
`admin_refresh_token` in localStorage — the backend's login response
already included it (`admin.controller.js`), but the frontend silently
dropped it. This is why `useAdminLogout` always sent `undefined` as the
token to revoke: the key it read from was never written.

**Changed:** `foodmitra-admin-side/src/api/axios.js`

Added a 401-retry/refresh response interceptor — this app was the only one
of the three frontends missing it (User-side and Vendor-side already had
this exact pattern). On a 401, it now calls `POST /api/admin/auth/refresh`
with the stored refresh token, retries the original request with the new
access token on success, and clears the session + redirects to `/` if
refresh fails (expired/revoked/missing refresh token).

**Changed:** `foodmitra-backend/src/controllers/admin.controller.js`

Found and fixed a related bug while working on this: `adminLogin` signed
the JWT's `role` claim as the admin's own **business role** (e.g.
`"SUPERADMIN"`), while the shared `POST /api/auth/refresh` route (used by
vendor/customer refresh too) signs it as the literal string `"admin"`. Two
different admin sessions — one from direct login, one from a refresh —
carried a different meaning in the same token field. `sseAuth.js`
(Phase 3) had already found and documented this by deliberately not
gating on `decoded.role` for admin SSE connections. Now both routes sign
`role: "admin"` consistently and carry the actual business role as a
separate `adminRole` claim. Nothing in the current codebase gated on
`decoded.role` for admins, so this is a safe, non-breaking cleanup — but it
removes a footgun for any future role-based check (see issue #12, RBAC
schema exists but is unused — this is a small step toward that being safe
to build on later).

---

## #5 / #16 — No global error handler, no crash-proofing
**New file:** `foodmitra-backend/src/middleware/errorHandler.js`

- `AppError` — a small `Error` subclass carrying an HTTP `status`, for new
  code that wants to `throw new AppError("message", 400)` instead of the
  existing `err.status = 400; throw err` pattern already used in
  `coupon.controller.js`. Both styles work with the handler below.
- `asyncHandler(fn)` — wraps an async route so a rejected promise reaches
  `next(err)` instead of becoming an unhandled rejection. Optional; every
  existing controller already has its own try/catch, this is mainly for
  future code.
- `notFoundHandler` — same 404 JSON shape as before, now its own exported
  function instead of an inline handler in `app.js`.
- `errorHandler` — the actual global `(err, req, res, next)` middleware,
  registered last in `app.js`. Maps known error shapes to sensible status
  codes instead of a raw 500 + leaked internals:
  - Prisma `P2002` (unique constraint) → 409
  - Prisma `P2025` (record not found) → 404
  - Multer errors (file too large, disallowed file type) → 400
  - `JsonWebTokenError` / `TokenExpiredError` → 401
  - CORS rejection → 403
  - Everything else → whatever `err.status` says, or 500
  In production (`NODE_ENV=production`), any 5xx error's message is
  replaced with a generic `"Internal Server Error"` before it reaches the
  client (the real message + stack is still logged server-side) — outside
  production the real message comes through, since that's useful in dev.

**Changed:** `foodmitra-backend/src/app.js` — wires in `notFoundHandler`
and `errorHandler` as the final two middlewares (error handler must be
last). Also see CORS/helmet/rate-limiting/logging changes below, all
wired in the same file.

**Rewritten:** `foodmitra-backend/src/server.js`

Previously just `app.listen(...)` with nothing else — a single unhandled
error anywhere in the process could crash it silently, dropping every open
SSE connection (every vendor/admin/customer dashboard currently streaming)
at once with no warning. Now:
- `process.on("uncaughtException", ...)` and
  `process.on("unhandledRejection", ...)` both log the error and trigger a
  graceful shutdown instead of an instant, silent crash.
- `SIGTERM` / `SIGINT` (the signals Docker `stop`, Railway/Render redeploys,
  and Ctrl+C send) trigger the same graceful shutdown path, but exit 0
  instead of 1.
- Graceful shutdown = `server.close()` (stop accepting new connections, let
  in-flight ones finish) with a 10-second forced-exit safety valve in case
  a long-lived SSE stream never closes on its own.

---

## Backend Infra / Production-Readiness Gaps (table)

| Area | What changed |
|---|---|
| **CORS** | **New file:** `foodmitra-backend/src/config/cors.js`. Replaces `cors({ origin: true, credentials: true })` (reflects any request origin) with an explicit allowlist read from `ALLOWED_ORIGINS` (comma-separated env var). Falls back to the three frontends' known dev ports if unset. Non-browser requests with no `Origin` header (curl, server-to-server) are still allowed through — only browser-origin mismatches are rejected. |
| **File upload validation** | **Changed:** `foodmitra-backend/src/middleware/upload.js`. Added a `fileFilter` — KYC docs (Aadhaar/PAN/GST/FSSAI) and restaurant/menu images now must be JPG/PNG/WEBP/PDF, checked by both MIME type and file extension. The existing 10MB size limit is unchanged. |
| **Rate limiting** | **New file:** `foodmitra-backend/src/middleware/rateLimiter.js`. `authLimiter` (10 req/15min per IP+email by default) applied to `/api/auth/*` and `/api/admin/auth/login` — the brute-force-able surface. `apiLimiter` (300 req/15min per IP by default) applied to all of `/api/*` as a general backstop, with `/api/sync/*` (SSE) exempted since a stream is one long-lived request, not repeated hits. Both configurable via env vars, both return the app's normal `{success, message}` JSON shape on 429 instead of the library's default. |
| **Security headers** | `app.js` now calls `app.use(helmet())` before any route. |
| **Input validation** | **Not done this phase.** Each controller still does its own ad-hoc manual checks (unchanged from the original analysis). Adding a schema-validation library (Zod or express-validator) is a larger, controller-by-controller change — flagged here as the next logical Phase 5 item rather than rushed into this bundle. |
| **Logging** | **New file:** `foodmitra-backend/src/utils/logger.js`. `morgan` HTTP access logging (`dev` format to console outside production, `combined` format to both console and a daily rotating-by-filename file under `foodmitra-backend/logs/` in production — gitignored, same as `uploads/`). A small `logger.info/warn/error` wrapper for controllers that want structured, timestamped logs instead of bare `console.error`. Existing `console.error` calls throughout the controllers were **not** mass-replaced — that's a mechanical but wide-reaching change better done as its own pass so it's easy to review, not bundled invisibly into this one. |
| **Automated tests** | **New:** `jest` + `supertest` added as dev dependencies, `foodmitra-backend/jest.config.js`, `foodmitra-backend/tests/errorHandler.test.js` (7 tests covering the new global error handler's status-code mapping, prod vs dev message behavior, and the 404 shape) and `tests/cors.test.js` (3 tests covering the allowlist). `npm test` added to `package.json`. **Scope note:** these deliberately don't touch Prisma/a real database — there's no test database configured in this project yet (no test `DATABASE_URL`, no seed/teardown), and standing one up is a bigger infra decision than a test-adding pass should make silently. Controllers that touch Prisma (order creation, coupon validation, auth) still have zero automated coverage — that's the highest-value next addition once a test DB exists. All 11 tests currently pass (`npm test` in `foodmitra-backend/`). |
| **Deployment config** | **New:** `Dockerfile` + `.dockerignore` in all four app folders, plus a root-level `docker-compose.yml` and `.env.example` wiring them together with a bundled Postgres. See "Docker" section below. **New:** `.github/workflows/ci.yml` — GitHub Actions CI that installs, builds/typechecks, and tests all four apps on every push/PR to `main`, plus a `docker-build` job that builds (but does not push) all four Docker images as a sanity check. Deployment itself (pushing images, running migrations against a real DB, choosing a host) is intentionally left as a follow-up — see the Dockerfile's comment on why `prisma migrate deploy` must be run explicitly, not automatically on container boot. |

---

## Docker

**New files:**
- `foodmitra-backend/Dockerfile`, `.dockerignore` — multi-stage: installs
  prod deps, runs `npx prisma generate` **inside** the image (this must
  happen in-container or you hit the "wrong OS target" Query Engine error
  Phase 2/3's changelogs already ran into locally), copies source, runs as
  a non-root user. Migrations are **not** run automatically on container
  start — see the Dockerfile's comment on why (multi-replica race
  condition risk) and `docker-compose.yml`'s top comment for the explicit
  one-off command to run them.
- `foodmitra vendor side/Dockerfile`, `nginx.conf`, `.dockerignore` and
  `foodmitra-admin-side/Dockerfile`, `nginx.conf`, `.dockerignore` — both
  are pure static Vite SPAs, so both build with `npm run build` then serve
  `dist/` via a minimal nginx config with SPA fallback routing (any
  unmatched path serves `index.html`, so client-side routing survives a
  hard refresh).
- `foodmitra user side/Dockerfile`, `.dockerignore` — this app is
  different from the other two frontends: it ships its own Express server
  (`server.ts`, built to `dist/server.cjs`) rather than being a pure static
  SPA, so its image runs `node dist/server.cjs` instead of nginx.
- `docker-compose.yml` (root) — orchestrates all four apps + a bundled
  Postgres 16 container, with named volumes for the database, uploaded KYC
  files (`backend_uploads`), and logs (`backend_logs`) so they survive a
  `docker compose up --build`. `.env.example` (root) documents every
  variable it reads.

**Not done:** no production TLS/reverse-proxy config (the compose file
exposes plain HTTP ports directly — put a real reverse proxy like Caddy or
nginx-with-certbot, or your platform's built-in TLS, in front of it for
anything public-facing), and the bundled Postgres container is meant for
local dev / small deployments — swap `DATABASE_URL` for a managed Postgres
for anything with real users. Per the original analysis's SSE finding
(#16), whatever host runs the `backend` image must be a persistent server,
not a serverless/functions platform — SSE needs a long-lived connection
that serverless can't hold open.

---

## Verification done this round
- `node --check` on every backend file touched/added (all pass).
- `npm test` in `foodmitra-backend/`: **11/11 tests pass** (error handler
  status-code mapping + prod/dev message behavior, 404 shape, CORS
  allowlist accept/reject/no-origin cases).
- `docker-compose.yml` and `.github/workflows/ci.yml` both parsed with a
  YAML validator — syntactically valid.
- `node --check` on the two changed admin-side files
  (`src/api/axios.js`, `src/api/hooks.js`).
- Did **not** run a live `docker build` or `docker compose up` in this
  environment (no Docker available in the sandbox this was built in) — the
  Dockerfiles follow standard, well-tested multi-stage patterns for
  Node/Express and Vite/nginx, but you should do one real `docker compose
  up -d --build` locally before relying on this for deployment.

---

## Still open (see main analysis doc)
- Input validation library (Zod/express-validator) across controllers —
  flagged above as the natural next item, not bundled into this phase.
- Mass-replacing `console.error` call sites with the new `logger` util.
- Real test coverage for Prisma-backed controllers (needs a test DB
  first).
- TLS/reverse-proxy in front of the Docker Compose stack.
- Everything already flagged as out-of-scope in earlier phases and never
  revisited: RBAC (#12) beyond the JWT-claim consistency fix above, real
  payment gateway integration (#13), email verification (#11), the 7
  static vendor feature pages (#10).

---

## File tree of everything in this bundle
```
.env.example                              (new, project root)
.github/workflows/ci.yml                  (new)
docker-compose.yml                        (new, project root)
PHASE4_CHANGELOG.md                       (this file)

foodmitra-backend/
  .dockerignore                           (new)
  .env.example                            (changed — new env vars)
  .gitignore                              (changed — adds logs/)
  Dockerfile                              (new)
  jest.config.js                          (new)
  package.json                            (changed — new deps + test script)
  package-lock.json                       (changed — regenerated)
  tests/errorHandler.test.js              (new)
  tests/cors.test.js                      (new)
  src/app.js                              (changed)
  src/server.js                           (rewritten)
  src/config/cors.js                      (new)
  src/controllers/admin.controller.js     (changed)
  src/middleware/errorHandler.js          (new)
  src/middleware/rateLimiter.js           (new)
  src/middleware/upload.js                (changed)
  src/routes/admin.routes.js              (changed)
  src/utils/logger.js                     (new)

foodmitra-admin-side/
  .dockerignore                           (new)
  Dockerfile                              (new)
  nginx.conf                              (new)
  src/api/axios.js                        (changed)
  src/api/hooks.js                        (changed)

foodmitra vendor side/
  .dockerignore                           (new)
  Dockerfile                              (new)
  nginx.conf                              (new)

foodmitra user side/
  .dockerignore                           (new)
  Dockerfile                              (new)
```
