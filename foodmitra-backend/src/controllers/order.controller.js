import prisma from "../config/prisma.js";
import { generateOrderNumber, generateTxnId } from "../utils/generateId.js";
import { serializeOrder } from "../utils/serializers.js";
import { broadcastToCustomer, broadcastToVendor } from "../utils/sse.js";
import { validateCouponForOrder } from "./coupon.controller.js";
import { notifyVendor } from "../utils/notify.js";

const ORDER_INCLUDE = {
  Restaurant: true,
  OrderItem: { include: { Product: { include: { Category: true } } } },
};

const DRIVER_NAMES = [
  "Rahul Sharma",
  "Amit Kumar",
  "Vijay Singh",
  "Sanjay Patel",
  "Rohit Verma",
];

// ==========================================
// CUSTOMER: POST /api/orders
// ==========================================
export const createOrder = async (req, res) => {
  try {
    const customer = req.customer;
    const {
      items,
      restaurantId,
      paymentMethod,
      deliveryAddress,
      notes,
      promoCode,
      discountAmount,
      totalAmount,
    } = req.body;

    if (!items || !items.length || !restaurantId) {
      return res
        .status(400)
        .json({
          success: false,
          message: "items and restaurantId are required",
        });
    }

    // Resolve / create a delivery address snapshot for this order
    let addressId = null;
    if (deliveryAddress) {
      const address = await prisma.customerAddress.create({
        data: {
          customerId: customer.id,
          label: deliveryAddress.label,
          addressLine1:
            deliveryAddress.addressLine1 || deliveryAddress.label || "Address",
          addressLine2: deliveryAddress.addressLine2,
          city: deliveryAddress.city || "Nagpur",
          state: deliveryAddress.state,
          postalCode: deliveryAddress.postalCode,
          addressType: deliveryAddress.addressType || "HOME",
        },
      });
      addressId = address.id;
    }

    // ---- SECURITY: never trust prices/discount/total from the client ----
    // Re-fetch real products from the DB and recompute everything server-side.
    const productIds = [...new Set(items.map((ci) => ci.menuItem?.id).filter(Boolean))];
    if (!productIds.length) {
      return res.status(400).json({ success: false, message: "No valid items provided" });
    }

    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const orderItemsData = [];
    let subtotal = 0;
    for (const ci of items) {
      const product = productMap.get(ci.menuItem?.id);
      const quantity = Number(ci.quantity) || 1;
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Item ${ci.menuItem?.id || ""} is no longer available`,
        });
      }
      if (product.restaurantId !== restaurantId) {
        return res.status(400).json({
          success: false,
          message: "All items must belong to the selected restaurant",
        });
      }
      const lineSubtotal = product.price * quantity;
      subtotal += lineSubtotal;
      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.price,
        subtotal: lineSubtotal,
      });
    }

    // Validate any promo code against the real Coupon table and compute
    // the discount from the server-side subtotal — the client's
    // discountAmount/totalAmount fields are ignored entirely.
    let discount = 0;
    let appliedCoupon = null;
    if (promoCode) {
      try {
        const result = await validateCouponForOrder({ code: promoCode, restaurantId, subtotal });
        discount = result.discount;
        appliedCoupon = result.coupon;
      } catch (couponError) {
        return res
          .status(couponError.status || 400)
          .json({ success: false, message: couponError.message });
      }
    }

    const total = subtotal - discount;

    // Phase 8: delivery fee, service charge, and GST are no longer
    // hardcoded (previously `tax: 0` and no delivery fee at all) — all
    // three now come from the admin-configurable PlatformSettings row.
    const settings = await prisma.platformSettings.findFirst();
    const gstPercent = settings?.gstPercent ?? 5;
    const serviceChargePercent = settings?.serviceChargePercent ?? 0;
    const deliveryFee = settings?.deliveryFee ?? 30;

    const tax = Number(((subtotal * gstPercent) / 100).toFixed(2));
    const serviceCharge = Number(((subtotal * serviceChargePercent) / 100).toFixed(2));
    const grandTotal = Number((total + tax + serviceCharge + deliveryFee).toFixed(2));

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          restaurantId,
          customerId: customer.id,
          orderNumber: generateOrderNumber(),
          status: "pending",
          paymentMethod: paymentMethod || "CASH",
          paymentStatus: "PENDING",
          subtotal,
          discount,
          tax,
          deliveryFee,
          serviceCharge,
          total: grandTotal,
          deliveryAddressId: addressId,
          notes,
          promoCode: appliedCoupon ? appliedCoupon.code : null,
          driverName:
            DRIVER_NAMES[Math.floor(Math.random() * DRIVER_NAMES.length)],
          driverPhone: `+91 9${Math.floor(100000000 + Math.random() * 899999999)}`,
          deliveryCoordX: 10,
          deliveryCoordY: 10,
          OrderItem: { create: orderItemsData },
        },
        include: ORDER_INCLUDE,
      });

      if (appliedCoupon) {
        await tx.couponUsage.create({
          data: {
            couponId: appliedCoupon.id,
            orderId: created.id,
            customerId: customer.id,
            discountAmount: discount,
          },
        });
        await tx.coupon.update({
          where: { id: appliedCoupon.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      return created;
    });

    const serialized = serializeOrder(order);

    // Phase 3: scoped broadcasts instead of a global one — only this
    // customer's own tab(s) and this restaurant's vendor dashboard receive
    // the event, not every connected client on the platform.
    broadcastToCustomer(customer.id, "order_created", serialized);

    // Tell the vendor a new order landed. notifyVendor() swallows its own
    // errors so a notification failure can never break order placement,
    // and (as of Phase 3) also pushes it live to an open vendor dashboard.
    const orderedRestaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { vendorId: true },
    });
    if (orderedRestaurant) {
      broadcastToVendor(orderedRestaurant.vendorId, "order_created", serialized);
      await notifyVendor(orderedRestaurant.vendorId, {
        title: "New order received",
        message: `Order #${order.orderNumber} for ₹${grandTotal} just came in.`,
        type: "NEW_ORDER",
      });
    }

    return res.status(201).json({ success: true, data: serialized });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/orders/reset  (demo utility - clears the current customer's orders)
// ==========================================
export const resetOrders = async (req, res) => {
  try {
    await prisma.order.deleteMany({ where: { customerId: req.customer.id } });
    broadcastToCustomer(req.customer.id, "orders_reset", []);
    return res.json({ success: true, message: "Orders reset" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/orders/:id/claim-reward
// Called after "Order Now & Spin Wheel" — awards the spin result once per order.
// ==========================================
export const claimSpinReward = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, value, code } = req.body;
    const customer = req.customer;

    if (value === undefined || !type) {
      return res.status(400).json({ success: false, message: "type and value are required" });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (order.customerId !== customer.id) {
      return res.status(403).json({ success: false, message: "This order does not belong to you" });
    }
    if (order.spinRewardClaimed) {
      return res.status(409).json({
        success: false,
        message: "Reward already claimed for this order",
        data: {
          spinRewardType: order.spinRewardType,
          spinRewardValue: order.spinRewardValue,
          spinRewardCode: order.spinRewardCode,
        },
      });
    }

    const [updatedOrder, updatedCustomer] = await prisma.$transaction([
      prisma.order.update({
        where: { id },
        data: {
          spinRewardClaimed: true,
          spinRewardType: type,
          spinRewardValue: Number(value),
          spinRewardCode: code || null,
        },
      }),
      type === "coins"
        ? prisma.customer.update({
            where: { id: customer.id },
            data: { rewardPoints: { increment: Number(value) } },
          })
        : prisma.customer.findUnique({ where: { id: customer.id } }),
    ]);

    return res.json({
      success: true,
      data: {
        orderId: updatedOrder.id,
        spinRewardType: updatedOrder.spinRewardType,
        spinRewardValue: updatedOrder.spinRewardValue,
        spinRewardCode: updatedOrder.spinRewardCode,
        rewardPoints: updatedCustomer.rewardPoints,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: GET /api/orders/rewards/balance
// ==========================================
export const getRewardBalance = async (req, res) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.customer.id },
      select: { rewardPoints: true },
    });
    return res.json({ success: true, data: { rewardPoints: customer.rewardPoints } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/orders/:id/cancel
// ==========================================
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: "cancelled",
        cancellationReason: reason || "Cancelled by customer",
      },
      include: ORDER_INCLUDE,
    });

    const serialized = serializeOrder(order);
    // Phase 3: notify the customer's own tab(s) and the restaurant's
    // vendor dashboard (so a live vendor order list reflects the
    // cancellation immediately), instead of a global broadcast.
    broadcastToCustomer(order.customerId, "order_updates", [serialized]);
    broadcastToVendor(order.Restaurant?.vendorId, "order_updates", [serialized]);

    return res.json({ success: true, data: serialized });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/orders/:id/rate
// ==========================================
export const rateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!rating) {
      return res
        .status(400)
        .json({ success: false, message: "rating is required" });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { rating: Number(rating), feedback: comment },
      include: ORDER_INCLUDE,
    });

    // Persist as a proper Review too, so vendor-side review endpoints see it.
    // Guard against a duplicate Review row if the customer re-submits/edits
    // their rating (previously this created a new row every time).
    const existingReview = await prisma.review.findFirst({ where: { orderId: order.id } });
    if (existingReview) {
      await prisma.review.update({
        where: { id: existingReview.id },
        data: { rating: Number(rating), comment },
      });
    } else {
      await prisma.review.create({
        data: {
          orderId: order.id,
          customerId: order.customerId,
          rating: Number(rating),
          comment,
        },
      });

      const ratedRestaurant = await prisma.restaurant.findUnique({
        where: { id: order.restaurantId },
        select: { vendorId: true },
      });
      if (ratedRestaurant) {
        await notifyVendor(ratedRestaurant.vendorId, {
          title: "New review received",
          message: `A customer left a ${rating}-star review on order #${order.orderNumber}.`,
          type: "NEW_REVIEW",
        });
      }
    }

    return res.json({ success: true, data: serializeOrder(order) });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: GET /api/orders/mine
// ==========================================
export const myOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.customer.id },
      include: ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: orders.map(serializeOrder) });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: GET /api/orders?restaurantId=&status=
// ==========================================
export const listVendorOrders = async (req, res) => {
  try {
    const { restaurantId, status, search, page = 1, limit = 20 } = req.query;
    if (!restaurantId) {
      return res
        .status(400)
        .json({ success: false, message: "restaurantId is required" });
    }

    const where = {
      restaurantId,
      ...(status && { status }),
      ...(search && { orderNumber: { contains: search, mode: "insensitive" } }),
    };

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { ...ORDER_INCLUDE, Customer: true },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    return res.json({
      success: true,
      data: {
        items: items.map((o) => ({
          ...serializeOrder(o),
          customerName: o.Customer?.name,
          customerPhone: o.Customer?.phone,
        })),
        total,
      },
    });
  } catch (error) {
    console.error("Create Order Error:");
    console.error(error);
    console.error(error.message);

    if (error.code) {
      console.error("Prisma Code:", error.code);
    }

    if (error.meta) {
      console.error("Prisma Meta:", error.meta);
    }
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: GET /api/orders/:id
// ==========================================
export const getOrderDetails = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        ...ORDER_INCLUDE,
        Customer: true,
        CustomerAddress: true,
        Delivery: true,
      },
    });
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }
    return res.json({
      success: true,
      data: {
        ...serializeOrder(order),
        customerName: order.Customer?.name,
        customerPhone: order.Customer?.phone,
        deliveryAddress: order.CustomerAddress,
      },
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: PATCH /api/orders/:id/status
// ==========================================
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];
    if (!status || !validStatuses.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status,
        ...(status === "delivered" && { paymentStatus: "PAID" }),
      },
      include: ORDER_INCLUDE,
    });

    // Also update/create the payment record when marked delivered & paid,
    // and lock in a commission snapshot at today's PlatformSettings rate
    // (Phase 7 — so historical commission doesn't silently shift if the
    // rate changes later).
    if (status === "delivered") {
      const existingPayment = await prisma.payment.findFirst({
        where: { orderId: order.id },
      });
      if (!existingPayment) {
        await prisma.payment.create({
          data: {
            orderId: order.id,
            paymentMethod: order.paymentMethod,
            paymentStatus: "PAID",
            transactionId: generateTxnId("PAY"),
            amount: order.total,
          },
        });
      }

      if (order.commissionAmount == null) {
        const settings = await prisma.platformSettings.findFirst();
        const commissionRate = settings?.commissionRate ?? 10;
        const commissionAmount = Number(((order.total * commissionRate) / 100).toFixed(2));
        const vendorEarning = Number((order.total - commissionAmount).toFixed(2));
        await prisma.order.update({
          where: { id: order.id },
          data: { commissionRate, commissionAmount, vendorEarning },
        });
      }
    }

    const serialized = serializeOrder(order);
    // Phase 3: the customer's live order-tracker updates instantly, and
    // the vendor's own dashboard (if open in another tab) stays in sync
    // too — scoped instead of a global broadcast.
    broadcastToCustomer(order.customerId, "order_updates", [serialized]);
    broadcastToVendor(order.Restaurant?.vendorId, "order_updates", [serialized]);

    return res.json({ success: true, data: serialized });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
