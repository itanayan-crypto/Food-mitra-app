import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { salesReport, productReport } from "../controllers/report.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/reports/sales:
 *   get:
 *     tags: [Reports]
 *     summary: Get vendor sales report
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Sales report data
 */
router.get("/sales", vendorAuth, salesReport);

/**
 * @swagger
 * /api/reports/products:
 *   get:
 *     tags: [Reports]
 *     summary: Get vendor product performance report
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Product report data
 */
router.get("/products", vendorAuth, productReport);

export default router;
