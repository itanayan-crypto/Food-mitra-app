import prisma from "../config/prisma.js";

// GET /api/admin/support/tickets?status=
export const listSupportTickets = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      prisma.supportTicket.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.supportTicket.count({ where }),
    ]);

    return res.json({ success: true, data: { items, total } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/support/tickets/:id/resolve
export const resolveSupportTicket = async (req, res) => {
  try {
    const { response } = req.body;
    const ticket = await prisma.supportTicket.update({
      where: { id: req.params.id },
      data: { status: "RESOLVED", response },
    });
    return res.json({ success: true, data: ticket });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
