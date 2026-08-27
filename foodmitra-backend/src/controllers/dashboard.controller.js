import prisma from "../config/prisma.js";

// Admin, platform-wide dashboard — GET /api/admin/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalVendors,
      pendingVendors,
      totalUsers,
      ordersToday,
      revenueTodayAgg,
      activeOrders,
      recentOrders,
      latestVendorApplications,
    ] = await Promise.all([
      prisma.vendor.count(),
      prisma.vendor.count({ where: { status: "PENDING" } }),
      prisma.customer.count(),
      prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.order.aggregate({
        where: { createdAt: { gte: startOfToday } },
        _sum: { total: true },
      }),
      prisma.order.count({ where: { status: { in: ["pending", "preparing", "out_for_delivery"] } } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { Restaurant: true },
      }),
      prisma.vendor.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, businessName: true, city: true, status: true },
      }),
    ]);

    // Revenue trend for the last 7 days
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date();
      dayStart.setHours(0, 0, 0, 0);
      dayStart.setDate(dayStart.getDate() - i);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const agg = await prisma.order.aggregate({
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
        _sum: { total: true },
      });

      trend.push({
        label: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: agg._sum.total || 0,
      });
    }

    return res.json({
      success: true,
      data: {
        totalVendors,
        pendingVendors,
        totalUsers,
        ordersToday,
        revenueToday: revenueTodayAgg._sum.total || 0,
        activeOrders,
        revenueTrend: trend,
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          restaurantName: o.Restaurant?.name,
          totalAmount: o.total,
        })),
        latestVendorApplications,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
