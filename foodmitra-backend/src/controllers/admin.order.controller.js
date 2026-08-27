import prisma from "../config/prisma.js";
import { generateTxnId } from "../utils/generateId.js";
import { serializeOrder } from "../utils/serializers.js";
import { broadcastToCustomer, broadcastToVendor } from "../utils/sse.js";
import { notifyVendor } from "../utils/notify.js";

// Orders still "in flight" — used both to scope the live-override dropdown
// sensibly and to decide what counts as "stuck". Same vocabulary the
// vendor-side updateOrderStatus endpoint already uses (order.controller.js).
const ACTIVE_STATUSES = ["pending", "preparing", "out_for_delivery"];
const VALID_STATUSES = ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"];

// Include used whenever we need to re-broadcast a full order (matches
// order.controller.js's ORDER_INCLUDE so serializeOrder() gets everything
// it expects).
const ORDER_BROADCAST_INCLUDE = {
  Restaurant: true,
  OrderItem: { include: { Product: { include: { Category: true } } } },
};

// Shared shape for the admin order-detail screen — used by both
// getOrderDetail and overrideOrderStatus so the "Force Override" panel gets
// back exactly what the page already renders, no separate refetch shape.
// (Also fixes the detail page previously reading `item.name` off a payload
// that only ever contained `item.productName`.)
const serializeAdminOrderDetail = (order) => ({
  id: order.id,
  orderNumber: order.orderNumber,
  restaurantName: order.Restaurant?.name,
  restaurantId: order.restaurantId,
  customerName: order.Customer?.name,
  customerPhone: order.Customer?.phone,
  driverName: order.driverName,
  driverPhone: order.driverPhone,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  totalAmount: order.total,
  subtotal: order.subtotal,
  discount: order.discount,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
  deliveryAddress: order.CustomerAddress,
  cancellationReason: order.cancellationReason,
  adminOverrideReason: order.adminOverrideReason,
  adminOverriddenAt: order.adminOverriddenAt,
  adminOverriddenBy: order.adminOverriddenBy,
  items: (order.OrderItem || []).map((oi) => ({
    name: oi.Product?.name || oi.productName,
    quantity: oi.quantity,
    price: oi.price,
    subtotal: oi.subtotal,
  })),
});

// GET /api/admin/orders?status=&search=&page=&stuck=true&stuckMinutes=120
export const listAllOrders = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20, stuck, stuckMinutes = 120 } = req.query;
    const isStuck = stuck === "true" || stuck === "1" || stuck === true;

    const where = {
      ...(status && { status }),
      ...(search && { orderNumber: { contains: search, mode: "insensitive" } }),
      // "Stuck" = still in an active (non-final) status and hasn't been
      // touched in longer than the threshold. Nothing else updates an
      // order's `updatedAt` while it's still pending/preparing/
      // out_for_delivery, so this doubles as "time in current status".
      ...(isStuck && {
        status: status || { in: ACTIVE_STATUSES },
        updatedAt: { lt: new Date(Date.now() - Number(stuckMinutes) * 60 * 1000) },
      }),
    };

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { Restaurant: true, Customer: true },
        orderBy: { updatedAt: "asc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    return res.json({
      success: true,
      data: {
        items: items.map((o) => ({
          id: o.id,
          restaurantName: o.Restaurant?.name,
          customerName: o.Customer?.name,
          totalAmount: o.total,
          status: o.status,
          paymentStatus: o.paymentStatus,
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
          minutesInStatus: Math.floor((Date.now() - new Date(o.updatedAt).getTime()) / 60000),
        })),
        total,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/orders/:id
export const getOrderDetail = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        Restaurant: true,
        Customer: true,
        CustomerAddress: true,
        Delivery: true,
        OrderItem: { include: { Product: true } },
      },
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.json({ success: true, data: serializeAdminOrderDetail(order) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// PATCH /api/admin/orders/:id/override-status
// body: { status, reason }
//
// Phase 6 — lets an admin force any order into any of the normal statuses,
// regardless of what the vendor/driver has done so far (e.g. a driver never
// updated the app after actually delivering, or an order was fat-fingered
// into "delivered" by mistake). Every override is logged on the order
// itself (adminOverrideReason/At/By) and both the customer's live tracker
// and the vendor's dashboard are notified immediately, the same way a
// normal vendor-driven status change already is.
// ==========================================
export const overrideOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status,
        adminOverrideReason: reason || null,
        adminOverriddenAt: new Date(),
        adminOverriddenBy: req.admin.id,
        ...(status === "delivered" && { paymentStatus: "PAID" }),
        ...(status === "cancelled" && {
          cancellationReason: reason || "Cancelled by admin override",
        }),
      },
      include: { ...ORDER_BROADCAST_INCLUDE, Customer: true, CustomerAddress: true },
    });

    // Mirrors the vendor-side updateOrderStatus behaviour: a "delivered"
    // order should always have a matching Payment record.
    if (status === "delivered") {
      const existingPayment = await prisma.payment.findFirst({ where: { orderId: order.id } });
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
    }

    const serialized = serializeOrder(order);
    broadcastToCustomer(order.customerId, "order_updates", [serialized]);
    broadcastToVendor(order.Restaurant?.vendorId, "order_updates", [serialized]);

    await notifyVendor(order.Restaurant?.vendorId, {
      title: "Order status overridden by admin",
      message: reason
        ? `Admin set order #${order.orderNumber} to "${status.replace(/_/g, " ")}": ${reason}`
        : `Admin set order #${order.orderNumber} to "${status.replace(/_/g, " ")}".`,
      type: "ORDER_OVERRIDE",
    });

    return res.json({ success: true, data: serializeAdminOrderDetail(order) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// Refund Management (Phase 6)
//
// Activates the `Refund` model, which existed in the schema (and even had
// an unused vendor-side POST /api/payments/refund) but nothing ever drove
// it end-to-end. Refunds are always issued against a Payment, so this only
// allows refunding orders that actually have money collected against them
// (paymentStatus PAID / PARTIALLY_REFUNDED) — there's nothing to give back
// on an order that was never charged.
// ==========================================

// GET /api/admin/orders/:id/refunds
export const listOrderRefunds = async (req, res) => {
  try {
    const { id } = req.params;
    const refunds = await prisma.refund.findMany({
      where: { orderId: id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: refunds });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/admin/orders/:id/refund
// body: { amount, reason }
export const processOrderRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, reason } = req.body;

    const refundAmount = Number(amount);
    if (!amount || Number.isNaN(refundAmount) || refundAmount <= 0) {
      return res.status(400).json({ success: false, message: "A positive amount is required" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { Restaurant: { select: { vendorId: true } } },
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    let payment = await prisma.payment.findFirst({ where: { orderId: id } });

    // Defensive fallback: paymentStatus says PAID but (for whatever reason)
    // there's no Payment row yet — create one now so the refund has
    // something real to attach to, instead of failing.
    if (!payment && order.paymentStatus === "PAID") {
      payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          paymentMethod: order.paymentMethod,
          paymentStatus: "PAID",
          transactionId: generateTxnId("PAY"),
          amount: order.total,
        },
      });
    }

    if (!payment) {
      return res.status(400).json({
        success: false,
        message: "This order has no completed payment to refund.",
      });
    }

    const previousRefunds = await prisma.refund.findMany({
      where: { paymentId: payment.id, refundStatus: { not: "REJECTED" } },
    });
    const alreadyRefunded = previousRefunds.reduce((sum, r) => sum + r.amount, 0);
    const remaining = payment.amount - alreadyRefunded;

    if (refundAmount > remaining) {
      return res.status(400).json({
        success: false,
        message: `Refund amount exceeds what's left to refund (₹${remaining.toFixed(2)} remaining of ₹${payment.amount.toFixed(2)}).`,
      });
    }

    const refund = await prisma.refund.create({
      data: {
        paymentId: payment.id,
        // Phase 9 — Refund now links directly to the order too (not just
        // via Payment), so it can be listed/queried per-order with no join.
        orderId: id,
        amount: refundAmount,
        reason: reason || null,
        refundId: generateTxnId("RFND"),
        refundStatus: "PROCESSED",
        processedBy: req.admin.id,
        processedAt: new Date(),
      },
    });

    const totalRefunded = alreadyRefunded + refundAmount;
    const newPaymentStatus = totalRefunded >= payment.amount ? "REFUNDED" : "PARTIALLY_REFUNDED";

    const [, updatedOrder] = await prisma.$transaction([
      prisma.payment.update({ where: { id: payment.id }, data: { paymentStatus: newPaymentStatus } }),
      prisma.order.update({
        where: { id },
        data: { paymentStatus: newPaymentStatus },
        include: ORDER_BROADCAST_INCLUDE,
      }),
    ]);

    const serialized = serializeOrder(updatedOrder);
    broadcastToCustomer(updatedOrder.customerId, "order_updates", [serialized]);
    broadcastToVendor(order.Restaurant?.vendorId, "order_updates", [serialized]);

    await notifyVendor(order.Restaurant?.vendorId, {
      title: "Refund processed",
      message: `Admin refunded ₹${refundAmount} on order #${updatedOrder.orderNumber}${reason ? ` — ${reason}` : ""}.`,
      type: "REFUND_PROCESSED",
    });

    return res.status(201).json({ success: true, data: refund });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
