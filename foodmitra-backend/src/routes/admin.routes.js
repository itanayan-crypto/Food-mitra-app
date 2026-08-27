import express from "express";
import {
  adminLogin,
  getProfile,
  updateProfile,
  changePassword,
  adminRefreshToken,
  adminLogout,
} from "../controllers/admin.controller.js";
import {
  listVendors,
  getVendorDetail,
  updateVendorStatus,
  suspendVendor,
  reviewVendorDocument,
} from "../controllers/admin.vendor.controller.js";
import { listUsers, getUserDetail, toggleUserBlock, toggleReviewFlag } from "../controllers/admin.user.controller.js";
import {
  listAllOrders,
  getOrderDetail,
  overrideOrderStatus,
  listOrderRefunds,
  processOrderRefund,
} from "../controllers/admin.order.controller.js";
import { listTransactions, approveVendorPayout } from "../controllers/admin.transaction.controller.js";
import {
  getVendorCommissionSummary,
  processBatchPayout,
  listPayoutBatches,
  exportFinancialReport,
} from "../controllers/admin.finance.controller.js";
import {
  listGlobalCategories,
  createGlobalCategory,
  updateGlobalCategory,
  deactivateGlobalCategory,
  listUnmappedVendorCategories,
  mapVendorCategory,
} from "../controllers/admin.category.controller.js";
import { platformReport, vendorPerformanceReport } from "../controllers/admin.report.controller.js";
import { listSupportTickets, resolveSupportTicket } from "../controllers/admin.support.controller.js";
import { listAllProducts, getProductDetail, moderateProduct } from "../controllers/admin.product.controller.js";
import {
  getAdminSettings,
  updateAdminSettings,
  listAdminNotifications,
  markAllAdminNotificationsRead,
} from "../controllers/admin.settings.controller.js";
import adminAuth from "../middleware/adminAuth.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// ==========================================
// Admin Authentication
// ==========================================

/**
 * @swagger
 * /api/admin/auth/login:
 *   post:
 *     tags: [Admin Authentication]
 *     summary: Admin login
 *     description: Authenticate an admin user and receive a JWT access token.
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
 *                 example: admin@foodmitra.com
 *               password:
 *                 type: string
 *                 example: Admin@123
 *     responses:
 *       200:
 *         description: Login successful, returns access token
 *       401:
 *         description: Invalid credentials
 */
router.post("/auth/login", authLimiter, adminLogin);

/**
 * @swagger
 * /api/admin/auth/refresh:
 *   post:
 *     tags: [Admin Authentication]
 *     summary: Refresh admin access token
 *     description: Exchange a valid refresh token (cookie) for a new access token.
 *     responses:
 *       200:
 *         description: New access token issued
 *       401:
 *         description: Missing or invalid refresh token
 */
router.post("/auth/refresh", adminRefreshToken);

/**
 * @swagger
 * /api/admin/auth/logout:
 *   post:
 *     tags: [Admin Authentication]
 *     summary: Admin logout
 *     description: Invalidate the current admin session/refresh token.
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post("/auth/logout", adminLogout);

// ==========================================
// Admin Profile
// ==========================================

/**
 * @swagger
 * /api/admin/me:
 *   get:
 *     tags: [Admin Profile]
 *     summary: Get current admin (short form)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Current admin details
 *       401:
 *         description: Unauthorized
 */
router.get("/me", adminAuth, getProfile);

/**
 * @swagger
 * /api/admin/profile:
 *   get:
 *     tags: [Admin Profile]
 *     summary: Get current admin profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Admin profile details
 *       401:
 *         description: Unauthorized
 */
router.get("/profile", adminAuth, getProfile);

/**
 * @swagger
 * /api/admin/profile/update:
 *   put:
 *     tags: [Admin Profile]
 *     summary: Update admin profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 *       401:
 *         description: Unauthorized
 */
router.put("/profile/update", adminAuth, updateProfile);

/**
 * @swagger
 * /api/admin/profile/change-password:
 *   put:
 *     tags: [Admin Profile]
 *     summary: Change admin password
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
 *         description: Password changed successfully
 *       401:
 *         description: Unauthorized or incorrect old password
 */
router.put("/profile/change-password", adminAuth, changePassword);

// ==========================================
// Vendor management
// ==========================================

/**
 * @swagger
 * /api/admin/vendors:
 *   get:
 *     tags: [Admin Vendors]
 *     summary: List all vendors
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter by vendor status (pending, approved, rejected, suspended)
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
 *         description: List of vendors
 *       401:
 *         description: Unauthorized
 */
router.get("/vendors", adminAuth, listVendors);

/**
 * @swagger
 * /api/admin/vendors/{id}:
 *   get:
 *     tags: [Admin Vendors]
 *     summary: Get vendor detail
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vendor details
 *       404:
 *         description: Vendor not found
 */
router.get("/vendors/:id", adminAuth, getVendorDetail);

/**
 * @swagger
 * /api/admin/vendors/{id}/status:
 *   patch:
 *     tags: [Admin Vendors]
 *     summary: Approve or reject a vendor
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vendor status updated
 *       404:
 *         description: Vendor not found
 */
router.patch("/vendors/:id/status", adminAuth, updateVendorStatus);

/**
 * @swagger
 * /api/admin/vendors/{id}/suspend:
 *   patch:
 *     tags: [Admin Vendors]
 *     summary: Suspend or reinstate a vendor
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
 *               suspended:
 *                 type: boolean
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vendor suspension status updated
 *       404:
 *         description: Vendor not found
 */
router.patch("/vendors/:id/suspend", adminAuth, suspendVendor);

/**
 * @swagger
 * /api/admin/vendors/{vendorId}/documents/{docId}/review:
 *   patch:
 *     tags: [Admin Vendors]
 *     summary: Approve/reject ONE vendor document (Phase 9 — document-by-document checklist, not a blanket status flip)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: vendorId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: docId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [APPROVED, REJECTED, PENDING]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Document reviewed
 *       404:
 *         description: Document not found for this vendor
 */
router.patch("/vendors/:vendorId/documents/:docId/review", adminAuth, reviewVendorDocument);

// ==========================================
// User management
// ==========================================

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin Users]
 *     summary: List all customers/users
 *     security: [{ bearerAuth: [] }]
 *     parameters:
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
 *         description: List of users
 */
router.get("/users", adminAuth, listUsers);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     tags: [Admin Users]
 *     summary: Get user detail
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 *       404:
 *         description: User not found
 */
router.get("/users/:id", adminAuth, getUserDetail);

/**
 * @swagger
 * /api/admin/users/{id}/block:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Block or unblock a user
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
 *               blocked:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User block status updated
 *       404:
 *         description: User not found
 */
router.patch("/users/:id/block", adminAuth, toggleUserBlock);

/**
 * @swagger
 * /api/admin/reviews/{id}/flag:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Flag/unflag a review (Phase 9 — feeds the Customer CRM's review-flag history; full moderation is Phase 10)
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
 *             properties:
 *               flagged:
 *                 type: boolean
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Review flag state updated
 */
router.patch("/reviews/:id/flag", adminAuth, toggleReviewFlag);

// ==========================================
// Orders (platform-wide)
// ==========================================

/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     tags: [Admin Orders]
 *     summary: List all orders (platform-wide)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: stuck
 *         schema:
 *           type: boolean
 *         description: Phase 6 — only return orders still in an active status that haven't been updated in stuckMinutes
 *       - in: query
 *         name: stuckMinutes
 *         schema:
 *           type: integer
 *           default: 120
 *     responses:
 *       200:
 *         description: List of orders
 */
router.get("/orders", adminAuth, listAllOrders);

/**
 * @swagger
 * /api/admin/orders/{id}:
 *   get:
 *     tags: [Admin Orders]
 *     summary: Get order detail
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
router.get("/orders/:id", adminAuth, getOrderDetail);

/**
 * @swagger
 * /api/admin/orders/{id}/override-status:
 *   patch:
 *     tags: [Admin Orders]
 *     summary: Force-override an order's status (Phase 6)
 *     description: Sets an order to any status regardless of its current state, e.g. to fix a stuck or mismarked order. Logs the admin, reason, and timestamp on the order and notifies the customer/vendor live.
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, preparing, out_for_delivery, delivered, cancelled]
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order status overridden
 *       404:
 *         description: Order not found
 */
router.patch("/orders/:id/override-status", adminAuth, overrideOrderStatus);

/**
 * @swagger
 * /api/admin/orders/{id}/refunds:
 *   get:
 *     tags: [Admin Orders]
 *     summary: List refunds issued against an order (Phase 6)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of refunds for this order
 */
router.get("/orders/:id/refunds", adminAuth, listOrderRefunds);

/**
 * @swagger
 * /api/admin/orders/{id}/refund:
 *   post:
 *     tags: [Admin Orders]
 *     summary: Process a partial or full refund for an order (Phase 6)
 *     description: Requires the order to have a completed (PAID) payment. Rejects amounts beyond what's left to refund.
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
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Refund processed
 *       400:
 *         description: Invalid amount or no completed payment to refund
 *       404:
 *         description: Order not found
 */
router.post("/orders/:id/refund", adminAuth, processOrderRefund);

// ==========================================
// Transactions
// ==========================================

/**
 * @swagger
 * /api/admin/transactions:
 *   get:
 *     tags: [Admin Transactions]
 *     summary: List all transactions
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of transactions
 */
router.get("/transactions", adminAuth, listTransactions);

/**
 * @swagger
 * /api/admin/transactions/{id}/approve-payout:
 *   post:
 *     tags: [Admin Transactions]
 *     summary: Approve a vendor payout
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payout approved
 *       404:
 *         description: Transaction not found
 */
router.post("/transactions/:id/approve-payout", adminAuth, approveVendorPayout);

// ==========================================
// Reports
// ==========================================

/**
 * @swagger
 * /api/admin/reports/platform:
 *   get:
 *     tags: [Admin Reports]
 *     summary: Platform-wide performance report
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Platform report data
 */
router.get("/reports/platform", adminAuth, platformReport);

/**
 * @swagger
 * /api/admin/reports/vendor-performance:
 *   get:
 *     tags: [Admin Reports]
 *     summary: Vendor performance report
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Vendor performance report data
 */
router.get("/reports/vendor-performance", adminAuth, vendorPerformanceReport);

// ==========================================
// Support tickets
// ==========================================

/**
 * @swagger
 * /api/admin/support/tickets:
 *   get:
 *     tags: [Admin Support]
 *     summary: List support tickets
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of support tickets
 */
router.get("/support/tickets", adminAuth, listSupportTickets);

/**
 * @swagger
 * /api/admin/support/tickets/{id}/resolve:
 *   patch:
 *     tags: [Admin Support]
 *     summary: Resolve a support ticket
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ticket resolved
 *       404:
 *         description: Ticket not found
 */
router.patch("/support/tickets/:id/resolve", adminAuth, resolveSupportTicket);

// ==========================================
// Platform settings
// ==========================================

/**
 * @swagger
 * /api/admin/settings:
 *   get:
 *     tags: [Admin Settings]
 *     summary: Get platform settings
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Platform settings
 */
router.get("/settings", adminAuth, getAdminSettings);

/**
 * @swagger
 * /api/admin/settings/update:
 *   put:
 *     tags: [Admin Settings]
 *     summary: Update platform settings
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Settings updated
 */
router.put("/settings/update", adminAuth, updateAdminSettings);

// ==========================================
// Notifications
// ==========================================

/**
 * @swagger
 * /api/admin/notifications:
 *   get:
 *     tags: [Admin Notifications]
 *     summary: List admin notifications
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of notifications
 */
router.get("/notifications", adminAuth, listAdminNotifications);

/**
 * @swagger
 * /api/admin/notifications/read-all:
 *   put:
 *     tags: [Admin Notifications]
 *     summary: Mark all admin notifications as read
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.put("/notifications/read-all", adminAuth, markAllAdminNotificationsRead);

/**
 * @swagger
 * /api/admin/products:
 *   get:
 *     tags: [Admin Menu Moderation]
 *     summary: List products across all vendors, filterable by moderation status
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: moderationStatus
 *         schema: { type: string, enum: [APPROVED, FLAGGED, REJECTED] }
 *       - in: query
 *         name: restaurantId
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: List of products
 */
router.get("/products", adminAuth, listAllProducts);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   get:
 *     tags: [Admin Menu Moderation]
 *     summary: Get full detail of a single product (any vendor)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product detail
 *       404:
 *         description: Product not found
 */
router.get("/products/:id", adminAuth, getProductDetail);

/**
 * @swagger
 * /api/admin/products/{id}/moderate:
 *   patch:
 *     tags: [Admin Menu Moderation]
 *     summary: Approve, flag, or reject a product listing
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action: { type: string, enum: [approve, flag, reject] }
 *               notes: { type: string }
 *     responses:
 *       200:
 *         description: Product moderation status updated
 *       400:
 *         description: Invalid action
 */
router.patch("/products/:id/moderate", adminAuth, moderateProduct);


/**
 * @swagger
 * /api/admin/finance/commissions:
 *   get:
 *     tags: [Admin Finance]
 *     summary: Per-vendor commission + pending payout summary
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Vendor commission summary
 */
router.get("/finance/commissions", adminAuth, getVendorCommissionSummary);

/**
 * @swagger
 * /api/admin/finance/payouts/batch:
 *   post:
 *     tags: [Admin Finance]
 *     summary: Process payouts for multiple vendors in a single batch
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               vendorIds:
 *                 type: array
 *                 items: { type: string }
 *     responses:
 *       200:
 *         description: Batch processed
 *       400:
 *         description: No payable vendors in the batch
 */
router.post("/finance/payouts/batch", adminAuth, processBatchPayout);

/**
 * @swagger
 * /api/admin/finance/payout-batches:
 *   get:
 *     tags: [Admin Finance]
 *     summary: List past payout batches
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: List of payout batches
 */
router.get("/finance/payout-batches", adminAuth, listPayoutBatches);

/**
 * @swagger
 * /api/admin/finance/reports/export:
 *   get:
 *     tags: [Admin Finance]
 *     summary: Download a CSV financial report (Excel-compatible)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [commissions, transactions] }
 *     responses:
 *       200:
 *         description: CSV file
 */
router.get("/finance/reports/export", adminAuth, exportFinancialReport);

/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     tags: [Admin Category Governance]
 *     summary: List the platform's global category/cuisine taxonomy
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: includeInactive
 *         schema: { type: string, enum: ["true", "false"] }
 *     responses:
 *       200:
 *         description: List of global categories
 *   post:
 *     tags: [Admin Category Governance]
 *     summary: Create a new global category
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               cuisineType: { type: string }
 *               sortOrder: { type: integer }
 *     responses:
 *       201:
 *         description: Global category created
 *       409:
 *         description: Name already exists
 */
router.get("/categories", adminAuth, listGlobalCategories);
router.post("/categories", adminAuth, createGlobalCategory);

/**
 * @swagger
 * /api/admin/categories/unmapped:
 *   get:
 *     tags: [Admin Category Governance]
 *     summary: List vendor categories not yet linked to the global taxonomy
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Unmapped vendor categories
 */
router.get("/categories/unmapped", adminAuth, listUnmappedVendorCategories);

/**
 * @swagger
 * /api/admin/categories/vendor-mapping/{categoryId}:
 *   patch:
 *     tags: [Admin Category Governance]
 *     summary: Link (or unlink) a vendor's category to a global category
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               globalCategoryId: { type: string, nullable: true }
 *     responses:
 *       200:
 *         description: Mapping updated
 */
router.patch("/categories/vendor-mapping/:categoryId", adminAuth, mapVendorCategory);

/**
 * @swagger
 * /api/admin/categories/{id}:
 *   put:
 *     tags: [Admin Category Governance]
 *     summary: Update a global category (rename, reorder, change cuisine type)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Global category updated
 *   delete:
 *     tags: [Admin Category Governance]
 *     summary: Deactivate a global category (soft delete)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Global category deactivated
 */
router.put("/categories/:id", adminAuth, updateGlobalCategory);
router.delete("/categories/:id", adminAuth, deactivateGlobalCategory);

export default router;
