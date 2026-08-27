import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { listCategories, createCategory, categoryAnalytics, listTaxonomy } from "../controllers/category.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/categories/analytics:
 *   get:
 *     tags: [Categories]
 *     summary: Get category analytics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Category analytics data
 */
router.get("/analytics", vendorAuth, categoryAnalytics);

/**
 * @swagger
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: List categories for the logged-in vendor
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get("/", vendorAuth, listCategories);

/**
 * @swagger
 * /api/categories/create:
 *   post:
 *     tags: [Categories]
 *     summary: Create a new category
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created
 */
router.post("/create", vendorAuth, createCategory);

/**
 * @swagger
 * /api/categories/taxonomy:
 *   get:
 *     tags: [Categories]
 *     summary: List the admin-governed global category taxonomy (Phase 8)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of active global categories
 */
router.get("/taxonomy", vendorAuth, listTaxonomy);

export default router;
