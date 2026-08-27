import express from "express";
import { vendorAuth, customerAuth } from "../middleware/auth.js";
import {
  createCustomerSupportTicket,
  createVendorSupportTicket,
  listMyTickets,
} from "../controllers/support.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/support/tickets:
 *   post:
 *     tags: [Support]
 *     summary: Raise a support ticket (customer)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subject, message]
 *             properties:
 *               subject:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Ticket created
 *   get:
 *     tags: [Support]
 *     summary: List my support tickets (customer)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of tickets raised by the logged-in customer
 */
router.post("/tickets", customerAuth, createCustomerSupportTicket);
router.get("/tickets", customerAuth, listMyTickets);

/**
 * @swagger
 * /api/support/vendor-tickets:
 *   post:
 *     tags: [Support]
 *     summary: Raise a support ticket (vendor)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subject, message]
 *             properties:
 *               subject:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Ticket created
 *   get:
 *     tags: [Support]
 *     summary: List my support tickets (vendor)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of tickets raised by the logged-in vendor
 */
router.post("/vendor-tickets", vendorAuth, createVendorSupportTicket);
router.get("/vendor-tickets", vendorAuth, listMyTickets);

export default router;
