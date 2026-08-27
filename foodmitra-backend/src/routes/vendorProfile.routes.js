import express from "express";
import { vendorAuth } from "../middleware/auth.js";
import { restaurantImageUpload } from "../middleware/upload.js";
import {
  getVendorProfile,
  updateVendorProfile,
  changeVendorPassword,
  getVendorActivityLogs,
} from "../controllers/vendorProfile.controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/profile/logs:
 *   get:
 *     tags: [Vendor Profile]
 *     summary: Get vendor activity logs
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of activity log entries
 */
router.get("/logs", vendorAuth, getVendorActivityLogs);

/**
 * @swagger
 * /api/profile:
 *   get:
 *     tags: [Vendor Profile]
 *     summary: Get vendor profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Vendor profile details
 */
router.get("/", vendorAuth, getVendorProfile);

/**
 * @swagger
 * /api/profile/update:
 *   put:
 *     tags: [Vendor Profile]
 *     summary: Update vendor profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               businessName:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
const optionalRestaurantImageUpload = (req, res, next) => {
  if (req.is("multipart/form-data")) {
    return restaurantImageUpload(req, res, next);
  }
  next();
};

router.put("/update", vendorAuth, optionalRestaurantImageUpload, updateVendorProfile);

/**
 * @swagger
 * /api/profile/change-password:
 *   put:
 *     tags: [Vendor Profile]
 *     summary: Change vendor password
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [oldPassword, newPassword]
 *             properties:
 *               oldPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password changed
 *       401:
 *         description: Incorrect old password
 */
router.put("/change-password", vendorAuth, changeVendorPassword);

export default router;
