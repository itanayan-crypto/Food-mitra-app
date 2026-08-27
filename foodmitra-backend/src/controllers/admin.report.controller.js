import prisma from "../config/prisma.js";

// GET /api/admin/reports/platform?timeframe=weekly|monthly|yearly
export const platformReport = async (req, res) => {
  try {
    const { timeframe = "monthly" } = req.query;
    const days = timeframe === "weekly" ? 7 : timeframe === "yearly" ? 365 : 30;

    const revenueByPeriod = [];
    const bucketCount = timeframe === "yearly" ? 12 : days;
    const bucketSizeDays = timeframe === "yearly" ? 30 : 1;

    for (let i = bucketCount - 1; i >= 0; i--) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - i * bucketSizeDays);
      const end = new Date(start);
      end.setDate(end.getDate() + bucketSizeDays);

      const agg = await prisma.order.aggregate({
        where: { createdAt: { gte: start, lt: end } },
        _sum: { total: true },
      });

      revenueByPeriod.push({
        label:
          timeframe === "yearly"
            ? start.toLocaleDateString("en-US", { month: "short" })
            : start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        revenue: agg._sum.total || 0,
      });
    }

    return res.json({ success: true, data: { revenueByPeriod } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/reports/vendor-performance
export const vendorPerformanceReport = async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({
      where: { status: "APPROVED" },
      include: {
        Restaurant: {
          include: {
            Order: true,
          },
        },
      },
    });

    const report = vendors.map((v) => {
      const allOrders = v.Restaurant.flatMap((r) => r.Order);
      const totalOrders = allOrders.length;
      const totalRevenue = allOrders.reduce((s, o) => s + o.total, 0);
      const ratedOrders = allOrders.filter((o) => o.rating);
      const avgRating = ratedOrders.length
        ? ratedOrders.reduce((s, o) => s + o.rating, 0) / ratedOrders.length
        : 0;

      return {
        id: v.id,
        businessName: v.businessName,
        totalOrders,
        totalRevenue,
        avgRating: Number(avgRating.toFixed(2)),
      };
    });

    return res.json({ success: true, data: report.sort((a, b) => b.totalRevenue - a.totalRevenue) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
