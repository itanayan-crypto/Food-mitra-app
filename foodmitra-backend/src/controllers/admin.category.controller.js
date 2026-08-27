import prisma from "../config/prisma.js";

// ==========================================
// Phase 8 — Centralized Category Governance
//
// Vendors still create their own `Category` rows scoped to their own
// restaurant (unchanged — this was too deeply wired into product
// creation/menu display to safely rip out in this phase without a much
// bigger migration). What's new is a platform-level `GlobalCategory`
// taxonomy that admin owns exclusively, and an optional
// `Category.globalCategoryId` link so a vendor's "Biryani" category can
// be mapped to the platform's standardized "Biryani" entry.
//
// This gives admin real oversight — a single place to see every
// distinct category name vendors have invented, standardize naming, and
// track which vendor categories are still unmapped/inconsistent —
// without requiring an immediate breaking change to how vendors create
// products today.
// ==========================================

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GET /api/admin/categories
export const listGlobalCategories = async (req, res) => {
  try {
    const { includeInactive } = req.query;
    const categories = await prisma.globalCategory.findMany({
      where: includeInactive === "true" ? {} : { isActive: true },
      include: { _count: { select: { Category: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/admin/categories
export const createGlobalCategory = async (req, res) => {
  try {
    const { name, description, cuisineType, sortOrder } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "name is required" });
    }
    const category = await prisma.globalCategory.create({
      data: {
        name,
        slug: slugify(name),
        description: description || null,
        cuisineType: cuisineType || null,
        sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
        createdBy: req.admin.id,
      },
    });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ success: false, message: "A category with this name already exists" });
    }
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PUT /api/admin/categories/:id
export const updateGlobalCategory = async (req, res) => {
  try {
    const { name, description, cuisineType, sortOrder, isActive } = req.body;
    const category = await prisma.globalCategory.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name, slug: slugify(name) }),
        ...(description !== undefined && { description }),
        ...(cuisineType !== undefined && { cuisineType }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
    });
    return res.json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// DELETE /api/admin/categories/:id
// Soft-delete only (isActive: false) — a hard delete would cascade and
// silently unlink every vendor Category currently mapped to it.
export const deactivateGlobalCategory = async (req, res) => {
  try {
    const category = await prisma.globalCategory.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return res.json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/categories/unmapped
// Oversight view: every vendor-created Category that hasn't been linked
// to a standardized GlobalCategory yet — this is the actual "governance"
// worklist for an admin cleaning up inconsistent vendor taxonomy.
export const listUnmappedVendorCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { globalCategoryId: null },
      include: {
        Restaurant: { select: { name: true } },
        _count: { select: { Product: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/categories/vendor-mapping/:categoryId
// body: { globalCategoryId: string | null }
export const mapVendorCategory = async (req, res) => {
  try {
    const { globalCategoryId } = req.body;
    const category = await prisma.category.update({
      where: { id: req.params.categoryId },
      data: { globalCategoryId: globalCategoryId || null },
      include: { GlobalCategory: true, Restaurant: { select: { name: true } } },
    });
    return res.json({ success: true, data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
