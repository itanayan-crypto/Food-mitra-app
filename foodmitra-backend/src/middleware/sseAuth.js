import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "../config/prisma.js";

// ==========================================
// The browser's native EventSource cannot set an Authorization header, so
// SSE endpoints authenticate via a `?token=` query-string param instead of
// the usual `Authorization: Bearer` header the rest of the API uses. The
// token itself is the same short-lived access JWT already stored in
// localStorage — nothing new to generate on the frontend.
//
// These are deliberately lenient (never hard-fail the connection): an SSE
// stream with no/expired token still opens, it's just registered with no
// scoped audience so it won't receive any targeted broadcasts. This mirrors
// how the rest of this app already treats an unauthenticated dashboard
// visit — the page loads, it just has no personalized data yet.
// ==========================================

export const resolveSseCustomer = async (req) => {
  try {
    const token = req.query.token;
    if (!token) return null;
    const decoded = verifyAccessToken(token);
    if (decoded.role !== "customer") return null;
    const customer = await prisma.customer.findUnique({ where: { id: decoded.id } });
    if (!customer || customer.blocked) return null;
    return customer;
  } catch {
    return null;
  }
};

export const resolveSseVendor = async (req) => {
  try {
    const token = req.query.token;
    if (!token) return null;
    const decoded = verifyAccessToken(token);
    if (decoded.role !== "vendor") return null;
    const vendor = await prisma.vendor.findUnique({ where: { id: decoded.id } });
    if (!vendor || vendor.status === "SUSPENDED") return null;
    return vendor;
  } catch {
    return null;
  }
};

export const resolveSseAdmin = async (req) => {
  try {
    const token = req.query.token;
    if (!token) return null;
    const decoded = verifyAccessToken(token);
    // Note: unlike vendor/customer tokens, an admin token's `role` claim is
    // inconsistent across the codebase — admin.controller.js's login route
    // signs it with the Admin record's own business role (e.g.
    // "SUPERADMIN"), while the shared /api/auth/refresh route signs it with
    // the literal string "admin". This is a pre-existing inconsistency
    // (see Phase 4 notes), not something introduced here. To work
    // correctly with both, we don't gate on `decoded.role` at all — same
    // as the existing `middleware/adminAuth.js`, which also just resolves
    // the admin by id without checking the role claim.
    const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });
    if (!admin || !admin.active) return null;
    return admin;
  } catch {
    return null;
  }
};
