import express from "express";
import { customerAuth, optionalCustomerAuth } from "../middleware/auth.js";
import {
  createGroupOrder,
  joinGroupOrder,
  getGroupOrder,
  myGroupOrders,
  addItem,
  updateItem,
  removeItem,
  leaveGroupOrder,
  lockGroupOrder,
  cancelGroupOrder,
  checkoutGroupOrder,
  payGroupOrderShare,
  streamGroupOrder,
} from "../controllers/groupOrder.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: GroupOrders
 *   description: Shared-cart "group ordering" rooms — a host opens a room for a restaurant, friends join via a room code/link (with an account or as a guest), everyone adds their own items, and the host checks out into one real order with a per-person bill split.
 */

/**
 * @swagger
 * /api/group-orders:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Start a new group ordering room (host)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [restaurantId]
 *             properties:
 *               restaurantId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Room created — returns roomCode + the host's memberToken
 */
router.post("/", customerAuth, createGroupOrder);

/**
 * @swagger
 * /api/group-orders/mine:
 *   get:
 *     tags: [GroupOrders]
 *     summary: List group order rooms the logged-in customer is hosting or a member of
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of rooms
 */
router.get("/mine", customerAuth, myGroupOrders);

/**
 * @swagger
 * /api/group-orders/{roomCode}/join:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Join a room — with an account (Authorization header) or as a guest (guestName)
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               guestName:
 *                 type: string
 *                 description: Required only if not sending a customer bearer token
 *     responses:
 *       201:
 *         description: Joined — returns this member's id + memberToken
 *       404:
 *         description: Room not found
 *       409:
 *         description: Room is no longer open
 */
router.post("/:roomCode/join", optionalCustomerAuth, joinGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}:
 *   get:
 *     tags: [GroupOrders]
 *     summary: Get the current room state — members, per-member sub-carts, running totals
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Room snapshot
 *       404:
 *         description: Room not found
 */
router.get("/:roomCode", getGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/stream:
 *   get:
 *     tags: [GroupOrders]
 *     summary: Server-Sent Events stream of live room activity (joins, items, lock, checkout)
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event stream
 */
router.get("/:roomCode/stream", streamGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/items:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Add an item to your own sub-cart in this room
 *     description: >
 *       Identify yourself either with a customer bearer token, or with the
 *       `x-member-token` header (the memberToken returned when you joined).
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-member-token
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *                 default: 1
 *     responses:
 *       201:
 *         description: Item added — returns full room snapshot
 *       403:
 *         description: Not a member of this room
 */
router.post("/:roomCode/items", optionalCustomerAuth, addItem);

/**
 * @swagger
 * /api/group-orders/{roomCode}/items/{itemId}:
 *   patch:
 *     tags: [GroupOrders]
 *     summary: Change the quantity of one of your items (0 removes it)
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-member-token
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity:
 *                 type: number
 *     responses:
 *       200:
 *         description: Updated room snapshot
 *   delete:
 *     tags: [GroupOrders]
 *     summary: Remove one of your items from the room
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-member-token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated room snapshot
 */
router.patch("/:roomCode/items/:itemId", optionalCustomerAuth, updateItem);
router.delete("/:roomCode/items/:itemId", optionalCustomerAuth, removeItem);

/**
 * @swagger
 * /api/group-orders/{roomCode}/leave:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Leave a room you joined (host must cancel instead of leaving)
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-member-token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated room snapshot
 */
router.post("/:roomCode/leave", optionalCustomerAuth, leaveGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/lock:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Host locks the room — freezes joins/items without checking out yet
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated room snapshot
 *       403:
 *         description: Only the host can do this
 */
router.post("/:roomCode/lock", customerAuth, lockGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/cancel:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Host cancels the room
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated room snapshot
 */
router.post("/:roomCode/cancel", customerAuth, cancelGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/checkout:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Host checks out the room — places one real order and splits the bill per member
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentMethod:
 *                 type: string
 *               promoCode:
 *                 type: string
 *               notes:
 *                 type: string
 *               deliveryAddress:
 *                 type: object
 *     responses:
 *       201:
 *         description: Order placed — returns the order plus each member's Payment share
 *       400:
 *         description: Nobody has added any items yet, or an item is unavailable
 *       403:
 *         description: Only the host can do this
 */
router.post("/:roomCode/checkout", customerAuth, checkoutGroupOrder);

/**
 * @swagger
 * /api/group-orders/{roomCode}/payments/{paymentId}/pay:
 *   post:
 *     tags: [GroupOrders]
 *     summary: Mark your own split-share Payment as paid (simulated — no real gateway)
 *     description: >
 *       Identify yourself either with a customer bearer token, or with the
 *       `x-member-token` header (the memberToken returned when you joined).
 *       You can only pay the Payment row that belongs to you.
 *     parameters:
 *       - in: path
 *         name: roomCode
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: paymentId
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-member-token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment marked PAID — `allPaid` is true once every member's share is settled
 *       403:
 *         description: Not your payment, or not a member of this room
 *       404:
 *         description: Room, order, or payment not found
 */
router.post("/:roomCode/payments/:paymentId/pay", optionalCustomerAuth, payGroupOrderShare);

export default router;
