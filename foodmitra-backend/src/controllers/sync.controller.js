import prisma from "../config/prisma.js";
import { serializeOrder } from "../utils/serializers.js";
import { addClient, removeClient } from "../utils/sse.js";
import { resolveSseCustomer, resolveSseVendor, resolveSseAdmin } from "../middleware/sseAuth.js";

const HEARTBEAT_MS = 25000;

const openStream = (res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders?.();
};

const startHeartbeat = (res) => setInterval(() => {
  res.write(": heartbeat\n\n");
}, HEARTBEAT_MS);

// ==========================================
// GET /api/sync/events — customer order-tracking stream
// (existing route/path kept unchanged so the current customer-app
// EventSource(`${API_URL}/sync/events`) call keeps working as-is)
//
// Auth is optional here for backward compatibility, but as of Phase 3
// broadcasts are scoped per-customer (see utils/sse.js), so a connection
// with no/invalid token will still open (matches the existing "maybe
// unauthenticated" tolerance elsewhere in this flow) but won't receive
// any order events until it reconnects with a valid `?token=`.
// ==========================================
export const syncCustomerEvents = async (req, res) => {
  openStream(res);

  const customer = await resolveSseCustomer(req);
  addClient(res, customer
    ? { kind: "customer", customerId: customer.id }
    : { kind: "customer", customerId: null });

  try {
    if (customer) {
      const orders = await prisma.order.findMany({
        where: { customerId: customer.id },
        include: {
          Restaurant: true,
          OrderItem: { include: { Product: { include: { Category: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      res.write(`data: ${JSON.stringify({ type: "sync_initial", data: orders.map(serializeOrder) })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ type: "sync_initial", data: [] })}\n\n`);
    }
  } catch (err) {
    console.error("SSE customer initial sync error:", err);
  }

  const heartbeat = startHeartbeat(res);
  req.on("close", () => {
    clearInterval(heartbeat);
    removeClient(res);
  });
};

// ==========================================
// GET /api/sync/vendor-events — new in Phase 3 (#14)
// Live stream of this vendor's notifications + order activity so the
// vendor dashboard updates without a manual refresh. Requires a valid
// vendor access token as `?token=` (EventSource can't send headers).
// ==========================================
export const syncVendorEvents = async (req, res) => {
  const vendor = await resolveSseVendor(req);
  if (!vendor) {
    return res.status(401).json({ success: false, message: "Invalid or missing vendor token" });
  }

  openStream(res);
  addClient(res, { kind: "vendor", vendorId: vendor.id });

  try {
    const notifications = await prisma.notification.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.write(`data: ${JSON.stringify({ type: "sync_initial", data: notifications })}\n\n`);
  } catch (err) {
    console.error("SSE vendor initial sync error:", err);
  }

  const heartbeat = startHeartbeat(res);
  req.on("close", () => {
    clearInterval(heartbeat);
    removeClient(res);
  });
};

// ==========================================
// GET /api/sync/admin-events — new in Phase 3 (#14)
// Live stream of platform-wide admin notifications (new vendor signups,
// support tickets, etc). Requires a valid admin access token as `?token=`.
// ==========================================
export const syncAdminEvents = async (req, res) => {
  const admin = await resolveSseAdmin(req);
  if (!admin) {
    return res.status(401).json({ success: false, message: "Invalid or missing admin token" });
  }

  openStream(res);
  addClient(res, { kind: "admin" });

  try {
    const notifications = await prisma.adminNotification.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.write(`data: ${JSON.stringify({ type: "sync_initial", data: notifications })}\n\n`);
  } catch (err) {
    console.error("SSE admin initial sync error:", err);
  }

  const heartbeat = startHeartbeat(res);
  req.on("close", () => {
    clearInterval(heartbeat);
    removeClient(res);
  });
};
