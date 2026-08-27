import express from "express";
import { listRestaurants, getRestaurant } from "../controllers/restaurant.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/restaurants:
 *   get:
 *     tags: [Restaurants]
 *     summary: List all public restaurants
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of restaurants
 */
router.get("/", listRestaurants);

/**
 * @swagger
 * /api/restaurants/{id}:
 *   get:
 *     tags: [Restaurants]
 *     summary: Get restaurant details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restaurant details
 *       404:
 *         description: Restaurant not found
 */
router.get("/:id", getRestaurant);

export default router;
