import prisma from "../config/prisma.js";

// GET /api/admin/users?search=&page=
export const listUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        include: { _count: { select: { Order: true } }, CustomerAddress: true },
      }),
      prisma.customer.count({ where }),
    ]);

    return res.json({
      success: true,
      data: {
        items: customers.map((c) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          city: c.CustomerAddress?.[0]?.city || null,
          totalOrders: c._count.Order,
          blocked: c.blocked,
        })),
        total,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/users/:id?ordersPage=&ordersLimit=
export const getUserDetail = async (req, res) => {
  try {
    const { ordersPage = 1, ordersLimit = 10 } = req.query;
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id },
      include: {
        CustomerAddress: true,
        Review: { orderBy: { createdAt: "desc" }, include: { Order: { include: { Restaurant: true } } } },
        _count: { select: { Order: true } },
      },
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Phase 9 — full paginated order history (was hardcoded to the 10 most
    // recent with no way to see anything older), plus the two aggregate
    // fields (city, totalSpend) and createdAt that the admin-side
    // UserDetailPage.jsx has always tried to render but the backend never
    // actually sent — those fields always showed "—" before this.
    const [orders, deliveredAgg] = await Promise.all([
      prisma.order.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: "desc" },
        skip: (Number(ordersPage) - 1) * Number(ordersLimit),
        take: Number(ordersLimit),
        include: { Restaurant: true },
      }),
      prisma.order.aggregate({
        where: { customerId: customer.id, status: "delivered" },
        _sum: { total: true },
      }),
    ]);

    const defaultAddress =
      customer.CustomerAddress.find((a) => a.isDefault) || customer.CustomerAddress[0] || null;

    return res.json({
      success: true,
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        blocked: customer.blocked,
        blockedReason: customer.blockedReason,
        createdAt: customer.createdAt,
        city: defaultAddress?.city || null,
        address: defaultAddress
          ? [defaultAddress.addressLine1, defaultAddress.addressLine2, defaultAddress.city]
              .filter(Boolean)
              .join(", ")
          : null,
        totalOrders: customer._count.Order,
        totalSpend: deliveredAgg._sum.total || 0,
        // Address book — every saved address, not just the default one.
        addresses: customer.CustomerAddress,
        recentOrders: {
          items: orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            restaurantName: o.Restaurant?.name,
            totalAmount: o.total,
            status: o.status,
            createdAt: o.createdAt,
          })),
          page: Number(ordersPage),
          limit: Number(ordersLimit),
          total: customer._count.Order,
        },
        // Review history with flag state — the CRM's "review-flag history".
        reviews: customer.Review.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          restaurantName: r.Order?.Restaurant?.name,
          isFlagged: r.isFlagged,
          flagReason: r.flagReason,
          flaggedAt: r.flaggedAt,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/users/:id/block
export const toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const { blocked, reason } = req.body;

    const customer = await prisma.customer.update({
      where: { id },
      data: { blocked: Boolean(blocked), blockedReason: blocked ? reason || null : null },
    });

    return res.json({ success: true, data: { id: customer.id, blocked: customer.blocked } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/reviews/:id/flag
// body: { flagged, reason? }
// Phase 9 — lightweight flag/unflag used by the Customer CRM's
// review-flag history. Kept intentionally minimal (no delete/hide, no
// vendor-dispute handling) — that's Phase 10's Review Moderation scope;
// this just gives the CRM view something real to show and act on.
export const toggleReviewFlag = async (req, res) => {
  try {
    const { id } = req.params;
    const { flagged, reason } = req.body;

    const review = await prisma.review.update({
      where: { id },
      data: {
        isFlagged: Boolean(flagged),
        flagReason: flagged ? reason || null : null,
        flaggedBy: flagged ? req.admin.id : null,
        flaggedAt: flagged ? new Date() : null,
      },
    });

    return res.json({ success: true, data: review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
