import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     tags: [Vendor Notifications]
 *     summary: List vendor notifications
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of notifications
 */
router.get("/", vendorAuth, listNotifications);

/**
 * @swagger
 * /api/notifications/read-all:
 *   put:
 *     tags: [Vendor Notifications]
 *     summary: Mark all notifications as read
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.put("/read-all", vendorAuth, markAllNotificationsRead);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   put:
 *     tags: [Vendor Notifications]
 *     summary: Mark a single notification as read
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       404:
 *         description: Notification not found
 */
router.put("/:id/read", vendorAuth, markNotificationRead);

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     tags: [Vendor Notifications]
 *     summary: Delete a notification
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification deleted
 *       404:
 *         description: Notification not found
 */
router.delete("/:id", vendorAuth, deleteNotification);

export default router;
