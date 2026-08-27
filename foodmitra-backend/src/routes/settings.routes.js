import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/settings:
 *   get:
 *     tags: [Vendor Settings]
 *     summary: Get vendor account settings
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Vendor settings
 */
router.get("/", vendorAuth, getSettings);

/**
 * @swagger
 * /api/settings/update:
 *   put:
 *     tags: [Vendor Settings]
 *     summary: Update vendor account settings
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Settings updated
 */
router.put("/update", vendorAuth, updateSettings);

export default router;
