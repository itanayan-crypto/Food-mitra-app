import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import { getDashboardStats } from "../controllers/dashboard.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/admin/dashboard/stats:
 *   get:
 *     tags: [Admin Dashboard]
 *     summary: Get admin dashboard statistics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Dashboard stats (totals, revenue, growth, etc.)
 *       401:
 *         description: Unauthorized
 */
router.get("/stats", adminAuth, getDashboardStats);

export default router;
