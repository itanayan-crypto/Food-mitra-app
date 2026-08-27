import prisma from "../config/prisma.js";
import { v4 as uuidv4 } from "uuid";

export const listProducts = async (req, res) => {
  try {
    const { restaurantId, categoryId, status, search } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const where = {
      restaurantId,
      ...(categoryId && { categoryId }),
      ...(status && { status }),
      ...(search && { name: { contains: search, mode: "insensitive" } }),
    };

    const products = await prisma.product.findMany({
      where,
      include: { Category: true, ProductImage: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, data: products });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { Category: true, ProductImage: true },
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

export const addProduct = async (req, res) => {
  try {
    const {
      restaurantId,
      categoryId,
      name,
      description,
      price,
      discount,
      tax,
      stock,
      image,
      calories,
      isVeg,
    } = req.body;

    if (!restaurantId || !categoryId || !name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "restaurantId, categoryId, name and price are required",
      });
    }

    const product = await prisma.product.create({
      data: {
        restaurantId,
        categoryId,
        name,
        description,
        price: Number(price),
        discount: discount !== undefined ? Number(discount) : 0,
        tax: tax !== undefined ? Number(tax) : 5,
        stock: stock !== undefined ? Number(stock) : 0,
        sku: `SKU-${uuidv4().slice(0, 8).toUpperCase()}`,
        image,
        calories: calories !== undefined ? Number(calories) : 300,
        isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      },
    });

    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };
    ["price", "discount", "tax", "stock", "calories"].forEach((key) => {
      if (data[key] !== undefined) data[key] = Number(data[key]);
    });
    if (data.isVeg !== undefined) data.isVeg = Boolean(data.isVeg);
    // Prevent immutable / relation fields from being blindly overwritten
    delete data.id;
    delete data.restaurantId;
    delete data.sku;

    const product = await prisma.product.update({ where: { id }, data });
    return res.json({ success: true, data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: POST /api/products/bulk-import
// Lets a vendor upload a CSV/Excel file (parsed client-side into JSON —
// see ImportProductsModal.jsx) and create many products in one request,
// instead of the "Add Menu Item" form one at a time.
//
// Categories are matched by name (case-insensitive) against the vendor's
// own restaurant, and auto-created if they don't exist yet — a vendor
// bulk-importing a menu for the first time shouldn't have to go create
// every category by hand first.
//
// This is intentionally row-by-row tolerant: one bad row doesn't fail the
// whole import. Every row gets a result (created or a specific error), and
// the response reports both so the vendor can fix and re-upload just the
// failed rows.
// ==========================================
export const bulkImportProducts = async (req, res) => {
  try {
    const { restaurantId, products } = req.body;

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, message: "products must be a non-empty array" });
    }
    if (products.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Import is limited to 500 rows at a time — please split larger files.",
      });
    }

    // Cache category name -> id lookups/creations for this request so the
    // same category name across many rows only hits the DB once.
    const categoryCache = new Map();
    const resolveCategoryId = async (categoryName) => {
      const key = (categoryName || "Uncategorized").trim();
      if (categoryCache.has(key.toLowerCase())) return categoryCache.get(key.toLowerCase());

      let category = await prisma.category.findFirst({
        where: { restaurantId, name: { equals: key, mode: "insensitive" } },
      });
      if (!category) {
        category = await prisma.category.create({
          data: {
            restaurantId,
            name: key,
            slug: key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `category-${Date.now()}`,
          },
        });
      }
      categoryCache.set(key.toLowerCase(), category.id);
      return category.id;
    };

    const results = { created: 0, failed: 0, errors: [] };

    for (let i = 0; i < products.length; i++) {
      const row = products[i];
      const rowNum = i + 1;
      try {
        const name = (row.name || "").toString().trim();
        const price = Number(row.price);

        if (!name) {
          throw new Error("name is required");
        }
        if (!Number.isFinite(price) || price <= 0) {
          throw new Error("price must be a positive number");
        }

        const categoryId = await resolveCategoryId(row.category);

        await prisma.product.create({
          data: {
            restaurantId,
            categoryId,
            name,
            description: row.description ? String(row.description).trim() : null,
            price,
            discount: row.discount !== undefined && row.discount !== "" ? Number(row.discount) || 0 : 0,
            stock: row.stock !== undefined && row.stock !== "" ? Math.max(0, Number(row.stock) || 0) : 0,
            sku: `SKU-${uuidv4().slice(0, 8).toUpperCase()}`,
            image: row.image ? String(row.image).trim() : null,
            calories: row.calories !== undefined && row.calories !== "" ? Number(row.calories) || 300 : 300,
            isVeg:
              row.isVeg === undefined || row.isVeg === ""
                ? true
                : ["true", "yes", "veg", "1", true, 1].includes(
                    typeof row.isVeg === "string" ? row.isVeg.toLowerCase().trim() : row.isVeg,
                  ),
          },
        });
        results.created++;
      } catch (rowError) {
        results.failed++;
        results.errors.push({ row: rowNum, name: row.name || "(no name)", message: rowError.message });
      }
    }

    return res.status(201).json({ success: true, data: results });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
