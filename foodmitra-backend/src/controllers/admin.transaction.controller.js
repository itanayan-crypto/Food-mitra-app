import prisma from "../config/prisma.js";
import { notifyVendor } from "../utils/notify.js";

// GET /api/admin/transactions?status=&page=
export const listTransactions = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { Vendor: true },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.transaction.count({ where }),
    ]);

    return res.json({
      success: true,
      data: {
        items: items.map((t) => ({
          id: t.id,
          vendorName: t.Vendor?.businessName,
          type: t.type,
          amount: t.amount,
          status: t.status,
          createdAt: t.createdAt,
        })),
        total,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/admin/transactions/:id/approve-payout
export const approveVendorPayout = async (req, res) => {
  try {
    const transaction = await prisma.transaction.update({
      where: { id: req.params.id },
      data: { status: "COMPLETED" },
    });

    await notifyVendor(transaction.vendorId, {
      title: "Payout approved",
      message: `Your payout of ₹${transaction.amount} has been approved and processed.`,
      type: "PAYOUT_APPROVED",
    });

    return res.json({ success: true, data: transaction });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
