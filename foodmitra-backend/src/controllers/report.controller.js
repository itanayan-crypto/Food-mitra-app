import prisma from "../config/prisma.js";

export const salesReport = async (req, res) => {
  try {
    const { restaurantId, timeframe = "monthly" } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const days = timeframe === "weekly" ? 7 : timeframe === "yearly" ? 365 : 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const orders = await prisma.order.findMany({
      where: { restaurantId, createdAt: { gte: since } },
      orderBy: { createdAt: "asc" },
    });

    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

    // Group by day
    const byDay = {};
    orders.forEach((o) => {
      const key = o.createdAt.toISOString().slice(0, 10);
      byDay[key] = (byDay[key] || 0) + o.total;
    });
    const salesByPeriod = Object.entries(byDay).map(([label, revenue]) => ({ label, revenue }));

    return res.json({
      success: true,
      data: { totalRevenue, totalOrders, avgOrderValue, salesByPeriod },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const productReport = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const products = await prisma.product.findMany({
      where: { restaurantId },
      include: { OrderItem: true },
    });

    const report = products
      .map((p) => ({
        id: p.id,
        name: p.name,
        unitsSold: p.OrderItem.reduce((s, oi) => s + oi.quantity, 0),
        revenue: p.OrderItem.reduce((s, oi) => s + oi.subtotal, 0),
        stock: p.stock,
      }))
      .sort((a, b) => b.unitsSold - a.unitsSold);

    return res.json({ success: true, data: report });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
