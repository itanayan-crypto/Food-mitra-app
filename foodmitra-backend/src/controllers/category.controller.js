import prisma from "../config/prisma.js";

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const listCategories = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }
    const categories = await prisma.category.findMany({
      where: { restaurantId },
      include: { _count: { select: { Product: true } } },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { restaurantId, name, description, globalCategoryId } = req.body;
    if (!restaurantId || !name) {
      return res.status(400).json({ success: false, message: "restaurantId and name are required" });
    }
    const category = await prisma.category.create({
      data: { restaurantId, name, description, slug: slugify(name), globalCategoryId: globalCategoryId || null },
    });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/categories/taxonomy
// Vendor-facing read-only view of the admin-governed global taxonomy, so
// a vendor can optionally align their own category to a standardized
// one when creating it (Phase 8).
export const listTaxonomy = async (req, res) => {
  try {
    const categories = await prisma.globalCategory.findMany({
      where: { isActive: true },
      select: { id: true, name: true, cuisineType: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const categoryAnalytics = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const categories = await prisma.category.findMany({
      where: { restaurantId },
      include: { Product: { include: { OrderItem: true } } },
    });

    const analytics = categories.map((cat) => {
      const productCount = cat.Product.length;
      const unitsSold = cat.Product.reduce(
        (sum, p) => sum + p.OrderItem.reduce((s, oi) => s + oi.quantity, 0),
        0
      );
      const revenue = cat.Product.reduce(
        (sum, p) => sum + p.OrderItem.reduce((s, oi) => s + oi.subtotal, 0),
        0
      );
      return {
        id: cat.id,
        name: cat.name,
        productCount,
        unitsSold,
        revenue,
      };
    });

    return res.json({ success: true, data: analytics });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
