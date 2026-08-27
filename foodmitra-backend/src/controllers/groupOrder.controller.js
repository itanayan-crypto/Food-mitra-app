import prisma from "../config/prisma.js";
import { generateOrderNumber, generateTxnId, generateRoomCode, generateMemberToken } from "../utils/generateId.js";
import { serializeGroupOrder, serializeOrder } from "../utils/serializers.js";
import { addClient, removeClient, broadcastToGroupOrder, broadcastToCustomer, broadcastToVendor } from "../utils/sse.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { validateCouponForOrder } from "./coupon.controller.js";
import { notifyVendor } from "../utils/notify.js";

const GROUP_ORDER_INCLUDE = {
  Restaurant: true,
  Member: {
    include: { Item: { include: { Product: true } } },
    orderBy: { joinedAt: "asc" },
  },
  // Only populated once the room is checked out (checkoutGroupOrder creates
  // one Payment per contributing member). Included here so every member —
  // not just the host — can see and pay their own split share via
  // GET /group-orders/:roomCode, which everyone with the room code can call.
  Payment: true,
};

const DRIVER_NAMES = [
  "Rahul Sharma",
  "Amit Kumar",
  "Vijay Singh",
  "Sanjay Patel",
  "Rohit Verma",
];

// ==========================================
// Member resolution — group-order routes are used by a mix of logged-in
// customers and unauthenticated guests, so they can't use the hard-fail
// customerAuth middleware. Every member-scoped route instead:
//   1. Tries to resolve a logged-in customer from the Authorization header
//      (soft — doesn't fail if missing/invalid).
//   2. Falls back to the opaque `memberToken` issued at join-time, passed
//      as `x-member-token` header (or body/query as a fallback for
//      clients that can't set custom headers, e.g. EventSource).
// Either path resolves to a specific, active GroupOrderMember row.
// ==========================================
const extractBearerCustomer = async (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
    const decoded = verifyAccessToken(authHeader.split(" ")[1]);
    if (decoded.role !== "customer") return null;
    const customer = await prisma.customer.findUnique({ where: { id: decoded.id } });
    if (!customer || customer.blocked) return null;
    return customer;
  } catch {
    return null;
  }
};

const extractMemberToken = (req) =>
  req.headers["x-member-token"] || req.body?.memberToken || req.query?.memberToken || null;

const findActiveMember = (groupOrder, { customer, memberToken }) => {
  if (customer) {
    const byCustomer = groupOrder.Member.find((m) => m.customerId === customer.id && !m.leftAt);
    if (byCustomer) return byCustomer;
  }
  if (memberToken) {
    const byToken = groupOrder.Member.find((m) => m.memberToken === memberToken && !m.leftAt);
    if (byToken) return byToken;
  }
  return null;
};

const loadRoom = (roomCode) =>
  prisma.groupOrder.findUnique({ where: { roomCode }, include: GROUP_ORDER_INCLUDE });

const broadcastRoom = async (roomCode) => {
  const room = await loadRoom(roomCode);
  if (room) broadcastToGroupOrder(roomCode, "room_updated", serializeGroupOrder(room));
  return room;
};

// ==========================================
// POST /api/group-orders  (customer)
// Create a new shared-cart room for a restaurant. The creator becomes HOST.
// ==========================================
export const createGroupOrder = async (req, res) => {
  try {
    const customer = req.customer;
    const { restaurantId, notes } = req.body;

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }
    const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    // Retry on the (very unlikely) room-code collision.
    let groupOrder = null;
    for (let attempt = 0; attempt < 5 && !groupOrder; attempt++) {
      try {
        groupOrder = await prisma.groupOrder.create({
          data: {
            restaurantId,
            hostCustomerId: customer.id,
            roomCode: generateRoomCode(),
            notes,
            Member: {
              create: {
                customerId: customer.id,
                displayName: customer.name,
                role: "HOST",
                memberToken: generateMemberToken(),
              },
            },
          },
          include: GROUP_ORDER_INCLUDE,
        });
      } catch (err) {
        if (err.code !== "P2002") throw err; // unique constraint (roomCode) — retry
      }
    }
    if (!groupOrder) {
      return res.status(500).json({ success: false, message: "Could not allocate a room code, please try again" });
    }

    const host = groupOrder.Member[0];
    return res.status(201).json({
      success: true,
      data: {
        groupOrder: serializeGroupOrder(groupOrder),
        member: { id: host.id, memberToken: host.memberToken, role: host.role },
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// POST /api/group-orders/:roomCode/join  (optional customer auth, or guest)
// ==========================================
export const joinGroupOrder = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const { guestName } = req.body;

    const groupOrder = await loadRoom(roomCode);
    if (!groupOrder) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    if (groupOrder.status !== "OPEN") {
      return res.status(409).json({ success: false, message: `This room is ${groupOrder.status.toLowerCase()} and no longer accepting members` });
    }

    const customer = req.customer || null;

    if (customer) {
      const existing = groupOrder.Member.find((m) => m.customerId === customer.id);
      if (existing && !existing.leftAt) {
        return res.json({
          success: true,
          message: "Already joined",
          data: {
            groupOrder: serializeGroupOrder(groupOrder),
            member: { id: existing.id, memberToken: existing.memberToken, role: existing.role },
          },
        });
      }
      const member = existing
        ? await prisma.groupOrderMember.update({
            where: { id: existing.id },
            data: { leftAt: null, displayName: customer.name },
          })
        : await prisma.groupOrderMember.create({
            data: {
              groupOrderId: groupOrder.id,
              customerId: customer.id,
              displayName: customer.name,
              role: "MEMBER",
              memberToken: generateMemberToken(),
            },
          });

      const room = await broadcastRoom(roomCode);
      return res.status(201).json({
        success: true,
        data: {
          groupOrder: serializeGroupOrder(room),
          member: { id: member.id, memberToken: member.memberToken, role: member.role },
        },
      });
    }

    // Guest join — no account required.
    if (!guestName || !guestName.trim()) {
      return res.status(400).json({ success: false, message: "guestName is required to join without an account" });
    }
    const member = await prisma.groupOrderMember.create({
      data: {
        groupOrderId: groupOrder.id,
        guestName: guestName.trim(),
        displayName: guestName.trim(),
        role: "MEMBER",
        memberToken: generateMemberToken(),
      },
    });

    const room = await broadcastRoom(roomCode);
    return res.status(201).json({
      success: true,
      data: {
        groupOrder: serializeGroupOrder(room),
        member: { id: member.id, memberToken: member.memberToken, role: member.role },
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// GET /api/group-orders/:roomCode  (anyone with the roomCode)
// ==========================================
export const getGroupOrder = async (req, res) => {
  try {
    const room = await loadRoom(req.params.roomCode);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    return res.json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// GET /api/group-orders/mine  (customer)
// Rooms the logged-in customer is hosting or a member of.
// ==========================================
export const myGroupOrders = async (req, res) => {
  try {
    const rooms = await prisma.groupOrder.findMany({
      where: {
        OR: [
          { hostCustomerId: req.customer.id },
          { Member: { some: { customerId: req.customer.id, leftAt: null } } },
        ],
      },
      include: GROUP_ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return res.json({ success: true, data: rooms.map(serializeGroupOrder) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// POST /api/group-orders/:roomCode/items  (member: customer or guest token)
// ==========================================
export const addItem = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const { productId, quantity } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required" });
    }
    const qty = Math.max(1, Number(quantity) || 1);

    const groupOrder = await loadRoom(roomCode);
    if (!groupOrder) return res.status(404).json({ success: false, message: "Room not found" });
    if (groupOrder.status !== "OPEN") {
      return res.status(409).json({ success: false, message: "This room is no longer accepting changes" });
    }

    const customer = req.customer || (await extractBearerCustomer(req));
    const memberToken = extractMemberToken(req);
    const member = findActiveMember(groupOrder, { customer, memberToken });
    if (!member) {
      return res.status(403).json({ success: false, message: "You are not a member of this room — join it first" });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.restaurantId !== groupOrder.restaurantId) {
      return res.status(400).json({ success: false, message: "This item is not available at this restaurant" });
    }

    const existingItem = await prisma.groupOrderItem.findFirst({
      where: { groupOrderId: groupOrder.id, memberId: member.id, productId },
    });

    if (existingItem) {
      await prisma.groupOrderItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + qty, priceAtAdd: product.price },
      });
    } else {
      await prisma.groupOrderItem.create({
        data: {
          groupOrderId: groupOrder.id,
          memberId: member.id,
          productId,
          quantity: qty,
          priceAtAdd: product.price,
        },
      });
    }

    const room = await broadcastRoom(roomCode);
    return res.status(201).json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// PATCH /api/group-orders/:roomCode/items/:itemId  (owner or host)
// ==========================================
export const updateItem = async (req, res) => {
  try {
    const { roomCode, itemId } = req.params;
    const { quantity } = req.body;
    if (quantity === undefined) {
      return res.status(400).json({ success: false, message: "quantity is required" });
    }

    const groupOrder = await loadRoom(roomCode);
    if (!groupOrder) return res.status(404).json({ success: false, message: "Room not found" });
    if (groupOrder.status !== "OPEN") {
      return res.status(409).json({ success: false, message: "This room is no longer accepting changes" });
    }

    const customer = req.customer || (await extractBearerCustomer(req));
    const memberToken = extractMemberToken(req);
    const requester = findActiveMember(groupOrder, { customer, memberToken });
    if (!requester) {
      return res.status(403).json({ success: false, message: "You are not a member of this room" });
    }

    const item = groupOrder.Member.flatMap((m) => m.Item).find((it) => it.id === itemId);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    if (item.memberId !== requester.id && requester.role !== "HOST") {
      return res.status(403).json({ success: false, message: "You can only edit your own items" });
    }

    const qty = Number(quantity);
    if (qty <= 0) {
      await prisma.groupOrderItem.delete({ where: { id: itemId } });
    } else {
      await prisma.groupOrderItem.update({ where: { id: itemId }, data: { quantity: qty } });
    }

    const room = await broadcastRoom(roomCode);
    return res.json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// DELETE /api/group-orders/:roomCode/items/:itemId  (owner or host)
// ==========================================
export const removeItem = async (req, res) => {
  req.body = { ...req.body, quantity: 0 };
  return updateItem(req, res);
};

// ==========================================
// POST /api/group-orders/:roomCode/leave  (member, not host)
// ==========================================
export const leaveGroupOrder = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const groupOrder = await loadRoom(roomCode);
    if (!groupOrder) return res.status(404).json({ success: false, message: "Room not found" });
    if (groupOrder.status !== "OPEN") {
      return res.status(409).json({ success: false, message: "This room is no longer accepting changes" });
    }

    const customer = req.customer || (await extractBearerCustomer(req));
    const memberToken = extractMemberToken(req);
    const member = findActiveMember(groupOrder, { customer, memberToken });
    if (!member) return res.status(403).json({ success: false, message: "You are not a member of this room" });
    if (member.role === "HOST") {
      return res.status(400).json({ success: false, message: "The host can't leave — cancel the room instead" });
    }

    await prisma.$transaction([
      prisma.groupOrderItem.deleteMany({ where: { memberId: member.id } }),
      prisma.groupOrderMember.update({ where: { id: member.id }, data: { leftAt: new Date() } }),
    ]);

    const room = await broadcastRoom(roomCode);
    return res.json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Ensures the requester is the logged-in host of the room, or sends the
// appropriate error response. Returns the room on success, null otherwise.
const requireHost = async (req, res, roomCode) => {
  const groupOrder = await loadRoom(roomCode);
  if (!groupOrder) {
    res.status(404).json({ success: false, message: "Room not found" });
    return null;
  }
  if (!req.customer || req.customer.id !== groupOrder.hostCustomerId) {
    res.status(403).json({ success: false, message: "Only the host can do this" });
    return null;
  }
  return groupOrder;
};

// ==========================================
// POST /api/group-orders/:roomCode/lock  (host only)
// Freezes the room — no more joins/items/leaves — without checking out yet.
// ==========================================
export const lockGroupOrder = async (req, res) => {
  try {
    const groupOrder = await requireHost(req, res, req.params.roomCode);
    if (!groupOrder) return;
    if (groupOrder.status !== "OPEN") {
      return res.status(409).json({ success: false, message: `Room is already ${groupOrder.status.toLowerCase()}` });
    }
    await prisma.groupOrder.update({ where: { id: groupOrder.id }, data: { status: "LOCKED", lockedAt: new Date() } });
    const room = await broadcastRoom(groupOrder.roomCode);
    return res.json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// POST /api/group-orders/:roomCode/cancel  (host only)
// ==========================================
export const cancelGroupOrder = async (req, res) => {
  try {
    const groupOrder = await requireHost(req, res, req.params.roomCode);
    if (!groupOrder) return;
    if (!["OPEN", "LOCKED"].includes(groupOrder.status)) {
      return res.status(409).json({ success: false, message: `Room is already ${groupOrder.status.toLowerCase()}` });
    }
    await prisma.groupOrder.update({ where: { id: groupOrder.id }, data: { status: "CANCELLED" } });
    const room = await broadcastRoom(groupOrder.roomCode);
    return res.json({ success: true, data: serializeGroupOrder(room) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// POST /api/group-orders/:roomCode/checkout  (host only)
// Locks the room (if not already), recomputes every member's sub-cart
// from live product prices (never trusts the client), places one real
// Order for the whole room, and gives every contributing member their own
// Payment row for their proportional split share.
// ==========================================
export const checkoutGroupOrder = async (req, res) => {
  try {
    const groupOrder = await requireHost(req, res, req.params.roomCode);
    if (!groupOrder) return;
    if (!["OPEN", "LOCKED"].includes(groupOrder.status)) {
      return res.status(409).json({ success: false, message: `Room is already ${groupOrder.status.toLowerCase()}` });
    }

    const activeMembers = groupOrder.Member.filter((m) => !m.leftAt);
    const allItems = activeMembers.flatMap((m) => m.Item.map((it) => ({ ...it, member: m })));
    if (!allItems.length) {
      return res.status(400).json({ success: false, message: "Nobody has added any items yet" });
    }

    const { paymentMethod, deliveryAddress, notes, promoCode } = req.body;

    // Re-fetch real products and recompute every price server-side — the
    // same rule createOrder() follows for a normal single-customer order.
    const productIds = [...new Set(allItems.map((it) => it.productId))];
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const orderItemsData = [];
    const memberSubtotals = new Map(); // memberId -> subtotal
    let subtotal = 0;

    for (const it of allItems) {
      const product = productMap.get(it.productId);
      if (!product) {
        return res.status(400).json({ success: false, message: `An item in the shared cart is no longer available` });
      }
      const lineSubtotal = product.price * it.quantity;
      subtotal += lineSubtotal;
      memberSubtotals.set(it.memberId, (memberSubtotals.get(it.memberId) || 0) + lineSubtotal);
      orderItemsData.push({
        productId: product.id,
        productName: `${product.name} (${it.member.displayName})`,
        quantity: it.quantity,
        price: product.price,
        subtotal: lineSubtotal,
      });
    }

    let discount = 0;
    let appliedCoupon = null;
    const code = promoCode || groupOrder.promoCode;
    if (code) {
      try {
        const result = await validateCouponForOrder({ code, restaurantId: groupOrder.restaurantId, subtotal });
        discount = result.discount;
        appliedCoupon = result.coupon;
      } catch (couponError) {
        return res.status(couponError.status || 400).json({ success: false, message: couponError.message });
      }
    }
    const total = subtotal - discount;

    // Fix (this integration): the group-ordering package this was shipped
    // in predates this project's Phase 8 delivery-fee/service-charge/GST
    // work — it left `tax: 0` and no deliveryFee/serviceCharge at all, so a
    // group order's `total` would have been short by exactly those amounts
    // compared to every regular single-customer order.
    // order.controller.js's createOrder computes these three from
    // PlatformSettings; replicated here so a group-order checkout charges
    // the same way a normal checkout does.
    const settings = await prisma.platformSettings.findFirst();
    const gstPercent = settings?.gstPercent ?? 5;
    const serviceChargePercent = settings?.serviceChargePercent ?? 0;
    const deliveryFee = settings?.deliveryFee ?? 30;

    const tax = Number(((subtotal * gstPercent) / 100).toFixed(2));
    const serviceCharge = Number(((subtotal * serviceChargePercent) / 100).toFixed(2));
    const grandTotal = Number((total + tax + serviceCharge + deliveryFee).toFixed(2));

    let addressId = null;
    if (deliveryAddress) {
      const address = await prisma.customerAddress.create({
        data: {
          customerId: groupOrder.hostCustomerId,
          label: deliveryAddress.label,
          addressLine1: deliveryAddress.addressLine1 || deliveryAddress.label || "Address",
          addressLine2: deliveryAddress.addressLine2,
          city: deliveryAddress.city || "Nagpur",
          state: deliveryAddress.state,
          postalCode: deliveryAddress.postalCode,
          addressType: deliveryAddress.addressType || "HOME",
        },
      });
      addressId = address.id;
    }

    // Proportional split: each member pays their share of subtotal, scaled
    // up to include their share of discount, GST, service charge, and
    // delivery fee — so the shares always sum exactly to `grandTotal`
    // (last contributor absorbs any rounding remainder). Previously this
    // only split `subtotal - discount`, undercounting every member's
    // actual bill by their share of tax/serviceCharge/deliveryFee once
    // those were added above.
    const contributingMembers = activeMembers.filter((m) => memberSubtotals.get(m.id) > 0);
    const shares = contributingMembers.map((m) => {
      const memberSubtotal = memberSubtotals.get(m.id);
      const fraction = subtotal > 0 ? memberSubtotal / subtotal : 0;
      return { member: m, amount: Math.round(fraction * grandTotal * 100) / 100 };
    });
    const roundedSum = shares.reduce((s, x) => s + x.amount, 0);
    if (shares.length) {
      shares[shares.length - 1].amount = Math.round((shares[shares.length - 1].amount + (grandTotal - roundedSum)) * 100) / 100;
    }

    const { order, payments } = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          restaurantId: groupOrder.restaurantId,
          customerId: groupOrder.hostCustomerId,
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
          notes: notes || groupOrder.notes,
          promoCode: appliedCoupon ? appliedCoupon.code : null,
          driverName: DRIVER_NAMES[Math.floor(Math.random() * DRIVER_NAMES.length)],
          driverPhone: `+91 9${Math.floor(100000000 + Math.random() * 899999999)}`,
          deliveryCoordX: 10,
          deliveryCoordY: 10,
          OrderItem: { create: orderItemsData },
        },
      });

      if (appliedCoupon) {
        await tx.couponUsage.create({
          data: { couponId: appliedCoupon.id, orderId: created.id, customerId: groupOrder.hostCustomerId, discountAmount: discount },
        });
        await tx.coupon.update({ where: { id: appliedCoupon.id }, data: { usageCount: { increment: 1 } } });
      }

      const createdPayments = [];
      for (const { member, amount } of shares) {
        if (amount <= 0) continue;
        const payment = await tx.payment.create({
          data: {
            orderId: created.id,
            paymentMethod: paymentMethod || "CASH",
            paymentStatus: "PENDING",
            transactionId: generateTxnId("GRP"),
            amount,
            payerCustomerId: member.customerId,
            payerName: member.displayName,
            groupOrderId: groupOrder.id,
          },
        });
        createdPayments.push(payment);
      }

      await tx.groupOrder.update({
        where: { id: groupOrder.id },
        data: { status: "CHECKED_OUT", orderId: created.id, lockedAt: groupOrder.lockedAt || new Date(), checkedOutAt: new Date() },
      });

      return { order: created, payments: createdPayments };
    });

    const fullOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: { Restaurant: true, OrderItem: { include: { Product: { include: { Category: true } } } } },
    });
    const serializedOrder = serializeOrder(fullOrder);

    broadcastToCustomer(groupOrder.hostCustomerId, "order_created", serializedOrder);
    // Let every logged-in member's own device know the group order they were
    // part of has been placed, even though the Order itself belongs to the host.
    for (const m of activeMembers) {
      if (m.customerId && m.customerId !== groupOrder.hostCustomerId) {
        broadcastToCustomer(m.customerId, "group_order_checked_out", { roomCode: groupOrder.roomCode, order: serializedOrder });
      }
    }

    const orderedRestaurant = await prisma.restaurant.findUnique({ where: { id: groupOrder.restaurantId }, select: { vendorId: true } });
    if (orderedRestaurant) {
      broadcastToVendor(orderedRestaurant.vendorId, "order_created", serializedOrder);
      await notifyVendor(orderedRestaurant.vendorId, {
        title: "New group order received",
        message: `Order #${order.orderNumber} for ₹${total} came in from a ${activeMembers.length}-person group order.`,
        type: "NEW_ORDER",
      });
    }

    const room = await loadRoom(groupOrder.roomCode);
    broadcastToGroupOrder(groupOrder.roomCode, "checkout_complete", { groupOrder: serializeGroupOrder(room), order: serializedOrder });

    return res.status(201).json({
      success: true,
      data: {
        groupOrder: serializeGroupOrder(room),
        order: serializedOrder,
        payments: payments.map((p) => ({
          id: p.id,
          payerCustomerId: p.payerCustomerId,
          payerName: p.payerName,
          amount: p.amount,
          paymentStatus: p.paymentStatus,
          transactionId: p.transactionId,
        })),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// POST /api/group-orders/:roomCode/payments/:paymentId/pay
// (member: customer or guest token — pays their own split share)
//
// Simulated payment confirmation (same fidelity as the rest of this demo's
// payment flow — no real gateway call). A member can only mark their own
// Payment row as PAID. Once every Payment tied to the room's Order is PAID,
// the Order itself is flipped to paymentStatus "PAID" too.
// ==========================================
export const payGroupOrderShare = async (req, res) => {
  try {
    const { roomCode, paymentId } = req.params;
    const groupOrder = await loadRoom(roomCode);
    if (!groupOrder) return res.status(404).json({ success: false, message: "Room not found" });
    if (!groupOrder.orderId) {
      return res.status(409).json({ success: false, message: "This room hasn't been checked out yet" });
    }

    const customer = req.customer || (await extractBearerCustomer(req));
    const memberToken = extractMemberToken(req);
    const member = findActiveMember(groupOrder, { customer, memberToken });
    if (!member) {
      return res.status(403).json({ success: false, message: "You are not a member of this room" });
    }

    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment || payment.groupOrderId !== groupOrder.id) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    // Ownership check: logged-in members match by customerId. Guests have
    // no stable id on the Payment row (it's only ever payerName + null
    // payerCustomerId), so they're matched by display name — good enough
    // for this demo's trust model, same as the rest of the guest flow.
    const isOwner = member.customerId
      ? payment.payerCustomerId === member.customerId
      : !payment.payerCustomerId && payment.payerName === member.displayName;
    if (!isOwner) {
      return res.status(403).json({ success: false, message: "You can only pay your own share" });
    }

    if (payment.paymentStatus === "PAID" || payment.paymentStatus === "COMPLETED") {
      return res.json({ success: true, data: { payment, allPaid: false } });
    }

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: { paymentStatus: "PAID", paidAt: new Date() },
    });

    const siblingPayments = await prisma.payment.findMany({ where: { groupOrderId: groupOrder.id } });
    const allPaid = siblingPayments.every((p) =>
      p.id === updated.id ? true : p.paymentStatus === "PAID" || p.paymentStatus === "COMPLETED"
    );
    if (allPaid) {
      await prisma.order.update({ where: { id: groupOrder.orderId }, data: { paymentStatus: "PAID" } });
    }

    broadcastToGroupOrder(roomCode, "payment_updated", {
      paymentId: updated.id,
      paymentStatus: updated.paymentStatus,
      payerName: updated.payerName,
      allPaid,
    });

    return res.json({ success: true, data: { payment: updated, allPaid } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// GET /api/group-orders/:roomCode/stream  (SSE — anyone with the roomCode)
// ==========================================
export const streamGroupOrder = async (req, res) => {
  const { roomCode } = req.params;
  const room = await loadRoom(roomCode);
  if (!room) {
    return res.status(404).json({ success: false, message: "Room not found" });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders?.();

  addClient(res, { kind: "group", roomCode });
  res.write(`data: ${JSON.stringify({ type: "sync_initial", data: serializeGroupOrder(room) })}\n\n`);

  const heartbeat = setInterval(() => res.write(": heartbeat\n\n"), 25000);
  req.on("close", () => {
    clearInterval(heartbeat);
    removeClient(res);
  });
};
