import express from "express";
import { syncCustomerEvents, syncVendorEvents, syncAdminEvents } from "../controllers/sync.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/sync/events:
 *   get:
 *     tags: [Sync]
 *     summary: Subscribe to realtime order sync events (customer app)
 *     description: >
 *       Server-Sent Events (SSE) stream of the logged-in customer's order
 *       activity. Pass the customer access token as `?token=` since
 *       EventSource cannot send an Authorization header.
 *     parameters:
 *       - in: query
 *         name: token
 *         schema:
 *           type: string
 *         description: Customer access token (optional — connection still opens without one, just unscoped).
 *     responses:
 *       200:
 *         description: Event stream
 */
router.get("/events", syncCustomerEvents);

/**
 * @swagger
 * /api/sync/vendor-events:
 *   get:
 *     tags: [Sync]
 *     summary: Subscribe to realtime notification/order events (vendor app)
 *     description: >
 *       Server-Sent Events (SSE) stream scoped to the logged-in vendor.
 *       Requires `?token=` (vendor access token) — the connection is
 *       rejected with 401 if missing or invalid.
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event stream
 *       401:
 *         description: Invalid or missing vendor token
 */
router.get("/vendor-events", syncVendorEvents);

/**
 * @swagger
 * /api/sync/admin-events:
 *   get:
 *     tags: [Sync]
 *     summary: Subscribe to realtime platform notification events (admin app)
 *     description: >
 *       Server-Sent Events (SSE) stream of platform-wide admin
 *       notifications. Requires `?token=` (admin access token).
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event stream
 *       401:
 *         description: Invalid or missing admin token
 */
router.get("/admin-events", syncAdminEvents);

export default router;
