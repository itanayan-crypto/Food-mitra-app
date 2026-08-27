import prisma from "../config/prisma.js";
import { generateTxnId } from "../utils/generateId.js";

export const listPayments = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const payments = await prisma.payment.findMany({
      where: { Order: { restaurantId } },
      include: { Order: true, Refund: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, data: payments });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const triggerRefund = async (req, res) => {
  try {
    const { paymentId, amount, reason } = req.body;
    if (!paymentId || amount === undefined) {
      return res.status(400).json({ success: false, message: "paymentId and amount are required" });
    }

    // Regression fix (Phase 9, flagged during Phase 6): Refund.orderId
    // became a required field once the admin refund flow needed it — this
    // endpoint (vendor-facing) never supplied it and would have failed
    // Prisma validation the first time it was actually called.
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    const refund = await prisma.refund.create({
      data: {
        paymentId,
        orderId: payment.orderId,
        amount: Number(amount),
        reason,
        refundId: generateTxnId("RFND"),
        refundStatus: "PENDING",
      },
    });

    return res.status(201).json({ success: true, data: refund });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getPayout = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    const transactions = await prisma.transaction.findMany({
      where: { vendorId: restaurant.vendorId },
      orderBy: { createdAt: "desc" },
    });

    const totalPaid = transactions.filter((t) => t.status === "COMPLETED").reduce((s, t) => s + t.amount, 0);
    const pending = transactions.filter((t) => t.status === "PENDING").reduce((s, t) => s + t.amount, 0);

    return res.json({ success: true, data: { totalPaid, pending, transactions } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
