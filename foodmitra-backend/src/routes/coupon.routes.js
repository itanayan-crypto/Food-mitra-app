import express from "express";
import { vendorAuth, customerAuth } from "../middleware/auth.js";
import { listCoupons, createCoupon, validateCoupon } from "../controllers/coupon.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/coupons:
 *   get:
 *     tags: [Coupons]
 *     summary: List coupons for the logged-in vendor
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of coupons
 */
router.get("/", vendorAuth, listCoupons);

/**
 * @swagger
 * /api/coupons/create:
 *   post:
 *     tags: [Coupons]
 *     summary: Create a new coupon
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, discountType, discountValue]
 *             properties:
 *               code:
 *                 type: string
 *               discountType:
 *                 type: string
 *                 enum: [percentage, flat]
 *               discountValue:
 *                 type: number
 *               expiryDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Coupon created
 */
router.post("/create", vendorAuth, createCoupon);

/**
 * @swagger
 * /api/coupons/validate:
 *   post:
 *     tags: [Coupons]
 *     summary: Validate a coupon code for a restaurant/subtotal and preview the discount (customer)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, restaurantId, subtotal]
 *             properties:
 *               code:
 *                 type: string
 *               restaurantId:
 *                 type: string
 *               subtotal:
 *                 type: number
 *     responses:
 *       200:
 *         description: Coupon is valid, discount preview returned
 *       400:
 *         description: Coupon invalid, expired, or not applicable
 */
router.post("/validate", customerAuth, validateCoupon);

export default router;
