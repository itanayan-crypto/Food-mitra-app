import express from "express";
import { vendorAuth, customerAuth } from "../middleware/auth.js";
import {
  listReviews,
  reviewSummary,
  replyToReview,
  createReview,
  listPublicReviews,
} from "../controllers/review.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/reviews/summary:
 *   get:
 *     tags: [Reviews]
 *     summary: Get review summary (average rating, counts) for the logged-in vendor's restaurant
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Review summary data
 */
router.get("/summary", vendorAuth, reviewSummary);

/**
 * @swagger
 * /api/reviews/public:
 *   get:
 *     tags: [Reviews]
 *     summary: Public list of reviews for a restaurant (no login required)
 *     parameters:
 *       - in: query
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Paginated list of reviews with average rating
 */
router.get("/public", listPublicReviews);

/**
 * @swagger
 * /api/reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: List reviews for the logged-in vendor's own restaurant
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of reviews
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review for a delivered order (customer)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, rating]
 *             properties:
 *               orderId:
 *                 type: string
 *               productId:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Review created
 *       400:
 *         description: Order not yet delivered or invalid input
 *       404:
 *         description: Order not found
 *       409:
 *         description: Order already reviewed
 */
router.get("/", vendorAuth, listReviews);
router.post("/", customerAuth, createReview);

/**
 * @swagger
 * /api/reviews/{id}/reply:
 *   post:
 *     tags: [Reviews]
 *     summary: Reply to a review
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
 *             required: [reply]
 *             properties:
 *               reply:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reply posted
 *       404:
 *         description: Review not found
 */
router.post("/:id/reply", vendorAuth, replyToReview);

export default router;
