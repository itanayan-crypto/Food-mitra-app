import express from "express";
import { vendorAuth, customerAuth } from "../middleware/auth.js";
import {
  createOrder,
  resetOrders,
  cancelOrder,
  rateOrder,
  myOrders,
  listVendorOrders,
  getOrderDetails,
  updateOrderStatus,
  claimSpinReward,
  getRewardBalance,
} from "../controllers/order.controller.js";

const router = express.Router();

// ==========================================
// Customer routes
// ==========================================

/**
 * @swagger
 * /api/orders/reset:
 *   post:
 *     tags: [Orders]
 *     summary: Reset (clear) the customer's order history
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Orders reset
 */
router.post("/reset", customerAuth, resetOrders);

/**
 * @swagger
 * /api/orders/mine:
 *   get:
 *     tags: [Orders]
 *     summary: Get the logged-in customer's orders
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of the customer's orders
 */
router.get("/mine", customerAuth, myOrders);
router.get("/rewards/balance", customerAuth, getRewardBalance);
router.post("/:id/claim-reward", customerAuth, claimSpinReward);

/**
 * @swagger
 * /api/orders/{id}/cancel:
 *   post:
 *     tags: [Orders]
 *     summary: Cancel an order
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order cancelled
 *       404:
 *         description: Order not found
 */
router.post("/:id/cancel", customerAuth, cancelOrder);

/**
 * @swagger
 * /api/orders/{id}/rate:
 *   post:
 *     tags: [Orders]
 *     summary: Rate a completed order
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [rating]
 *             properties:
 *               rating:
 *                 type: number
 *               review:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order rated
 *       404:
 *         description: Order not found
 */
router.post("/:id/rate", customerAuth, rateOrder);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create a new order (customer)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, restaurantId]
 *             properties:
 *               restaurantId:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *               deliveryAddress:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: Validation error
 */
router.post("/", customerAuth, createOrder);

// ==========================================
// Vendor routes
// ==========================================

/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: List orders for the logged-in vendor
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of vendor orders
 */
router.get("/", vendorAuth, listVendorOrders);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status (vendor)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [accepted, preparing, ready, out_for_delivery, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Order status updated
 *       404:
 *         description: Order not found
 */
router.patch("/:id/status", vendorAuth, updateOrderStatus);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order details (vendor)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
router.get("/:id", vendorAuth, getOrderDetails);

export default router;
