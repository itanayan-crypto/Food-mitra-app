import prisma from "../config/prisma.js";
import { notifyVendor } from "../utils/notify.js";

// ==========================================
// Admin Menu Moderation (Phase 5, gap #2)
//
// Reactive moderation model: products go live immediately when a vendor
// creates them (unchanged from before), but an admin can review any
// product at any time and flag/reject it. A flagged or rejected product
// is immediately hidden from the customer-facing menu — see the
// `moderationStatus: "APPROVED"` filter added to restaurant.controller.js
// (getRestaurant / listRestaurants). Approving a previously
// flagged/rejected product makes it visible again.
// ==========================================

// GET /api/admin/products?moderationStatus=&restaurantId=&page=&limit=
export const listAllProducts = async (req, res) => {
  try {
    const { moderationStatus, restaurantId, page = 1, limit = 20 } = req.query;

    const where = {
      ...(moderationStatus && { moderationStatus }),
      ...(restaurantId && { restaurantId }),
    };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          Restaurant: { select: { id: true, name: true, vendorId: true } },
          Category: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.product.count({ where }),
    ]);

    return res.json({
      success: true,
      data: { items, total, page: Number(page), limit: Number(limit) },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/products/:id
export const getProductDetail = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        Restaurant: { select: { id: true, name: true, vendorId: true } },
        Category: { select: { id: true, name: true } },
        ProductImage: true,
      },
    });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.json({ success: true, data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/products/:id/moderate
// body: { action: "approve" | "flag" | "reject", notes?: string }
export const moderateProduct = async (req, res) => {
  try {
    const { action, notes } = req.body;
    const statusMap = { approve: "APPROVED", flag: "FLAGGED", reject: "REJECTED" };

    if (!statusMap[action]) {
      return res.status(400).json({
        success: false,
        message: "Invalid action. Must be one of: approve, flag, reject.",
      });
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        moderationStatus: statusMap[action],
        moderationNotes: notes || null,
        moderatedAt: new Date(),
        moderatedBy: req.admin.id,
      },
      include: { Restaurant: { select: { vendorId: true, name: true } } },
    });

    // Let the vendor know their listing was flagged/rejected so it isn't
    // a silent disappearance from their own dashboard.
    if (action === "flag" || action === "reject") {
      await notifyVendor(product.Restaurant.vendorId, {
        title: action === "flag" ? "Menu item flagged" : "Menu item removed",
        message: notes
          ? `"${product.name}" was ${action === "flag" ? "flagged" : "rejected"} by our team: ${notes}`
          : `"${product.name}" was ${action === "flag" ? "flagged" : "rejected"} by our team.`,
        type: "MENU_MODERATION",
      });
    }

    return res.json({ success: true, data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
