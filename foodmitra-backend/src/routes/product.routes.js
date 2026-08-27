import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { listProducts, getProduct, addProduct, editProduct, deleteProduct, bulkImportProducts } from "../controllers/product.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: List products for the logged-in vendor
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of products
 */
router.get("/", vendorAuth, listProducts);

/**
 * @swagger
 * /api/products/add:
 *   post:
 *     tags: [Products]
 *     summary: Add a new product
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price, categoryId]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               categoryId:
 *                 type: string
 *               image:
 *                 type: string
 *     responses:
 *       201:
 *         description: Product created
 */
router.post("/add", vendorAuth, addProduct);

/**
 * @swagger
 * /api/products/bulk-import:
 *   post:
 *     tags: [Products]
 *     summary: Bulk-create products from a parsed CSV/Excel file (max 500 rows per request)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [restaurantId, products]
 *             properties:
 *               restaurantId:
 *                 type: string
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [name, price]
 *                   properties:
 *                     name: { type: string }
 *                     category: { type: string }
 *                     price: { type: number }
 *                     discount: { type: number }
 *                     stock: { type: number }
 *                     description: { type: string }
 *                     image: { type: string }
 *                     calories: { type: number }
 *                     isVeg: { type: boolean }
 *     responses:
 *       201:
 *         description: Import finished (partial success possible — see errors array)
 *       400:
 *         description: Invalid request (no rows, too many rows, etc.)
 */
router.post("/bulk-import", vendorAuth, bulkImportProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product details
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details
 *       404:
 *         description: Product not found
 */
router.get("/:id", vendorAuth, getProduct);

/**
 * @swagger
 * /api/products/{id}/edit:
 *   put:
 *     tags: [Products]
 *     summary: Edit a product
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product updated
 *       404:
 *         description: Product not found
 */
router.put("/:id/edit", vendorAuth, editProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     tags: [Products]
 *     summary: Delete a product
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted
 *       404:
 *         description: Product not found
 */
router.delete("/:id", vendorAuth, deleteProduct);

export default router;
