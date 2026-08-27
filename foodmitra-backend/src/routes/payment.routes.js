import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { listPayments, triggerRefund, getPayout } from "../controllers/payment.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/payments/payout:
 *   get:
 *     tags: [Payments]
 *     summary: Get vendor payout summary
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Payout summary
 */
router.get("/payout", vendorAuth, getPayout);

/**
 * @swagger
 * /api/payments/refund:
 *   post:
 *     tags: [Payments]
 *     summary: Trigger a refund for a payment
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId]
 *             properties:
 *               orderId:
 *                 type: string
 *               amount:
 *                 type: number
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Refund triggered
 */
router.post("/refund", vendorAuth, triggerRefund);

/**
 * @swagger
 * /api/payments:
 *   get:
 *     tags: [Payments]
 *     summary: List payments for the logged-in vendor
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of payments
 */
router.get("/", vendorAuth, listPayments);

export default router;
