/**
 * Phase 4 — minimal test setup.
 *
 * Why these tests don't touch Prisma/the DB: this project has no test
 * database configured (no `DATABASE_URL` for a test env, no seed/teardown
 * scripts), and standing one up is a bigger infra decision than "add
 * tests" should quietly make on its own. So these tests cover the parts
 * of Phase 4 that are pure logic / middleware behavior — the error
 * handler's status-code mapping, the 404 shape, and the CORS allowlist —
 * using lightweight Express apps built in-memory, no real server or DB
 * required. This is a starting point, not full coverage: controllers that
 * touch Prisma (order creation, coupon validation, auth) still have zero
 * automated tests and are the highest-value next addition once a test DB
 * exists.
 */
export default {
  testEnvironment: "node",
  transform: {},
  testMatch: ["**/tests/**/*.test.js"],
};
