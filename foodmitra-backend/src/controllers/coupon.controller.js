import prisma from "../config/prisma.js";

// ==========================================
// Shared helper: validate a coupon code against the real Coupon table
// and compute the discount for a given subtotal. Used by both the
// public /validate endpoint and the order-creation flow so that a
// discount can never be applied without being checked server-side.
// Throws { status, message } on invalid coupon.
// ==========================================
export const validateCouponForOrder = async ({ code, restaurantId, subtotal }) => {
  if (!code) return null;

  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });

  if (!coupon) {
    const err = new Error("Invalid coupon code");
    err.status = 400;
    throw err;
  }
  if (coupon.restaurantId !== restaurantId) {
    const err = new Error("This coupon is not valid for this restaurant");
    err.status = 400;
    throw err;
  }
  if (coupon.status !== "ACTIVE") {
    const err = new Error("This coupon is no longer active");
    err.status = 400;
    throw err;
  }
  const now = new Date();
  if (now < coupon.startDate || now > coupon.endDate) {
    const err = new Error("This coupon has expired or is not yet active");
    err.status = 400;
    throw err;
  }
  if (coupon.usageCount >= coupon.usageLimit) {
    const err = new Error("This coupon has reached its usage limit");
    err.status = 400;
    throw err;
  }
  if (subtotal < coupon.minOrderValue) {
    const err = new Error(
      `Minimum order value of ₹${coupon.minOrderValue} required for this coupon`,
    );
    err.status = 400;
    throw err;
  }

  let discount =
    coupon.discountType === "percentage"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.maxDiscountValue != null) {
    discount = Math.min(discount, coupon.maxDiscountValue);
  }
  // Never let a discount exceed the order subtotal
  discount = Math.min(discount, subtotal);

  return { coupon, discount };
};

export const listCoupons = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }
    const coupons = await prisma.coupon.findMany({
      where: { restaurantId },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: coupons });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const createCoupon = async (req, res) => {
  try {
    const {
      restaurantId,
      code,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscountValue,
      startDate,
      endDate,
      usageLimit,
    } = req.body;

    if (!restaurantId || !code || !discountType || discountValue === undefined || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "restaurantId, code, discountType, discountValue, startDate and endDate are required",
      });
    }

    const coupon = await prisma.coupon.create({
      data: {
        restaurantId,
        code: code.toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderValue: minOrderValue !== undefined ? Number(minOrderValue) : 0,
        maxDiscountValue: maxDiscountValue !== undefined ? Number(maxDiscountValue) : null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        usageLimit: usageLimit !== undefined ? Number(usageLimit) : 100,
      },
    });

    return res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/coupons/validate
// Lets the checkout screen preview a discount before placing the order.
// The actual discount applied on the order is always recomputed again
// server-side inside createOrder — this endpoint never itself writes data.
// ==========================================
export const validateCoupon = async (req, res) => {
  try {
    const { code, restaurantId, subtotal } = req.body;

    if (!code || !restaurantId || subtotal === undefined) {
      return res.status(400).json({
        success: false,
        message: "code, restaurantId and subtotal are required",
      });
    }

    const result = await validateCouponForOrder({
      code,
      restaurantId,
      subtotal: Number(subtotal),
    });

    return res.json({
      success: true,
      data: {
        code: result.coupon.code,
        discountType: result.coupon.discountType,
        discountValue: result.coupon.discountValue,
        discount: result.discount,
      },
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
