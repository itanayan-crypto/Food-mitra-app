import express from "express";
import {
  vendorSignup,
  vendorLogin,
  refreshToken,
  logout,
  customerRegister,
  customerLogin,
  customerForgotPassword,
  customerResetPassword,
} from "../controllers/auth.controller.js";
import { vendorDocsUpload } from "../middleware/upload.js";

const router = express.Router();

// ==========================================
// Vendor auth
// ==========================================

/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     tags: [Auth]
 *     summary: Vendor signup
 *     description: Register a new vendor account with document uploads (multipart/form-data). Vendor status starts as pending until admin approval.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               businessName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phone:
 *                 type: string
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Vendor registered, pending admin approval
 *       400:
 *         description: Validation error
 */
router.post("/signup", vendorDocsUpload, vendorSignup);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Vendor login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials or vendor not approved yet
 */
router.post("/login", vendorLogin);

// ==========================================
// Shared
// ==========================================

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     responses:
 *       200:
 *         description: New access token issued
 *       401:
 *         description: Invalid or missing refresh token
 */
router.post("/refresh", refreshToken);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout current session
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post("/logout", logout);

// ==========================================
// Customer auth
// ==========================================

/**
 * @swagger
 * /api/auth/customer/register:
 *   post:
 *     tags: [Auth]
 *     summary: Customer registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Customer registered
 *       400:
 *         description: Validation error
 */
router.post("/customer/register", customerRegister);

/**
 * @swagger
 * /api/auth/customer/login:
 *   post:
 *     tags: [Auth]
 *     summary: Customer login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post("/customer/login", customerLogin);

/**
 * @swagger
 * /api/auth/customer/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request a password reset link (customer)
 *     description: Always returns a generic success message, whether or not the email is registered, to avoid leaking account existence.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Generic success message
 */
router.post("/customer/forgot-password", customerForgotPassword);

/**
 * @swagger
 * /api/auth/customer/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using a token from forgot-password (customer)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid or expired token
 */
router.post("/customer/reset-password", customerResetPassword);

export default router;
