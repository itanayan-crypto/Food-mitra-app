import express from "express";
import {
  geminiChat,
  geminiGenerate,
  analyzeMoodText,
  generateMoodRecommendations,
  submitMoodFeedback,
  getMoodHistory,
  getTrendingMoods,
} from "../controllers/gemini.controller.js";
import { customerAuth, optionalCustomerAuth } from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";
import { chatLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

/**
 * @swagger
 * /api/gemini/chat:
 *   post:
 *     tags: [Gemini]
 *     summary: Chat with the FoodMitra AI assistant
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [messages]
 *             properties:
 *               messages:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role: { type: string }
 *                     content: { type: string }
 *     responses:
 *       200:
 *         description: AI chat response
 *       429:
 *         description: Too many chat requests
 */
// optionalCustomerAuth first: populates req.customer (if a valid token is
// sent) so chatLimiter can key on customer id and geminiChat can offer
// personalized tools. Neither step rejects guests — they just don't get
// req.customer, and the AI degrades gracefully (see ai.service.js).
router.post("/chat", optionalCustomerAuth, chatLimiter, geminiChat);

/**
 * @swagger
 * /api/gemini/generate:
 *   post:
 *     tags: [Gemini]
 *     summary: (Legacy alias) Generate mood-based dish recommendations
 *     description: Kept for backwards compatibility with the existing frontend. Equivalent to POST /api/gemini/mood/recommend.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [feeling]
 *             properties:
 *               feeling: { type: string }
 *               dietPreference: { type: string }
 *               maxCalories: { type: number }
 *     responses:
 *       200:
 *         description: Mood-based recommendations
 */
router.post("/generate", optionalCustomerAuth, geminiGenerate);

/**
 * @swagger
 * /api/gemini/mood/analyze:
 *   post:
 *     tags: [Mood AI]
 *     summary: Classify a user's mood from free text (no DB lookup, instant)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [feeling]
 *             properties:
 *               feeling: { type: string }
 *     responses:
 *       200:
 *         description: Detected mood, tags and sentiment
 *       400:
 *         description: Missing feeling text
 */
router.post("/mood/analyze", analyzeMoodText);

/**
 * @swagger
 * /api/gemini/mood/recommend:
 *   post:
 *     tags: [Mood AI]
 *     summary: Generate AI mood-based dish recommendations grounded in real menu items
 *     description: >
 *       Uses Gemini (if GEMINI_API_KEY is configured) to rank real products retrieved
 *       from the catalog for the user's detected mood, diet preference and calorie limit.
 *       Falls back to a deterministic local heuristic if Gemini is unavailable.
 *       If called with a valid customer Bearer token, the query is saved to that
 *       customer's mood history.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [feeling]
 *             properties:
 *               feeling: { type: string }
 *               dietPreference: { type: string, example: "Veg" }
 *               maxCalories: { type: number, example: 500 }
 *               count: { type: number, example: 5 }
 *     responses:
 *       200:
 *         description: Mood-based recommendations
 *       400:
 *         description: Missing feeling text
 */
router.post("/mood/recommend", optionalCustomerAuth, generateMoodRecommendations);

/**
 * @swagger
 * /api/gemini/mood/feedback:
 *   post:
 *     tags: [Mood AI]
 *     summary: Mark whether a mood recommendation was helpful
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [moodQueryId, helpful]
 *             properties:
 *               moodQueryId: { type: string }
 *               helpful: { type: boolean }
 *     responses:
 *       200:
 *         description: Feedback recorded
 *       403:
 *         description: Not the owner of this mood query
 *       404:
 *         description: Mood query not found
 */
router.post("/mood/feedback", optionalCustomerAuth, submitMoodFeedback);

/**
 * @swagger
 * /api/gemini/mood/history:
 *   get:
 *     tags: [Mood AI]
 *     summary: Get the logged-in customer's mood recommendation history
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated mood query history
 *       401:
 *         description: Not authenticated
 */
router.get("/mood/history", customerAuth, getMoodHistory);

/**
 * @swagger
 * /api/gemini/mood/trending:
 *   get:
 *     tags: [Mood AI]
 *     summary: Admin analytics — trending moods and tags across all users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema: { type: integer, default: 7 }
 *     responses:
 *       200:
 *         description: Trending mood/tag counts
 *       401:
 *         description: Not authenticated as admin
 */
router.get("/mood/trending", adminAuth, getTrendingMoods);

export default router;
