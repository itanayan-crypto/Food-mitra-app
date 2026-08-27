import prisma from "../config/prisma.js";

export const getVendorDashboardStats = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalOrders, ordersToday, pendingOrders, totalProducts, revenueAgg, revenueTodayAgg, recentOrders] =
      await Promise.all([
        prisma.order.count({ where: { restaurantId } }),
        prisma.order.count({ where: { restaurantId, createdAt: { gte: startOfToday } } }),
        prisma.order.count({ where: { restaurantId, status: { in: ["pending", "preparing"] } } }),
        prisma.product.count({ where: { restaurantId } }),
        prisma.order.aggregate({ where: { restaurantId, paymentStatus: "PAID" }, _sum: { total: true } }),
        prisma.order.aggregate({
          where: { restaurantId, createdAt: { gte: startOfToday } },
          _sum: { total: true },
        }),
        prisma.order.findMany({
          where: { restaurantId },
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { Customer: true },
        }),
      ]);

    return res.json({
      success: true,
      data: {
        totalOrders,
        ordersToday,
        pendingOrders,
        totalProducts,
        totalRevenue: revenueAgg._sum.total || 0,
        revenueToday: revenueTodayAgg._sum.total || 0,
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          customerName: o.Customer?.name,
          total: o.total,
          status: o.status,
          createdAt: o.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
