import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { getVendorDashboardStats } from "../controllers/vendorDashboard.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     tags: [Vendor Dashboard]
 *     summary: Get vendor dashboard statistics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Dashboard stats (orders, revenue, ratings, etc.)
 */
router.get("/stats", vendorAuth, getVendorDashboardStats);

export default router;
