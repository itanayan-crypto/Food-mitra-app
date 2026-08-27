import prisma from "../config/prisma.js";
import { notifyVendor } from "../utils/notify.js";

// ==========================================
// Phase 7 — Payouts & Financial Reporting
//
// Commission is snapshotted per-order at delivery time (see
// order.controller.js's updateOrderStatus) into
// Order.commissionRate / commissionAmount / vendorEarning, using
// whatever PlatformSettings.commissionRate was active at that moment.
// This controller aggregates those snapshots per vendor, and lets an
// admin pay out several vendors at once as a single PayoutBatch instead
// of one Transaction at a time.
//
// "Pending payout" for a vendor = sum of vendorEarning across their
// delivered+paid orders, minus whatever has already been paid out to
// them via COMPLETED Transactions. This works entirely off existing
// data — no separate "unpaid orders" flag needed to get out of sync.
// ==========================================

const getVendorEarningsMap = async () => {
  const orders = await prisma.order.findMany({
    where: { status: "delivered", paymentStatus: "PAID", commissionAmount: { not: null } },
    select: {
      total: true,
      commissionAmount: true,
      vendorEarning: true,
      Restaurant: { select: { vendorId: true } },
    },
  });

  const map = new Map(); // vendorId -> { orderCount, grossRevenue, totalCommission, totalEarning }
  for (const o of orders) {
    const vendorId = o.Restaurant?.vendorId;
    if (!vendorId) continue;
    const entry = map.get(vendorId) || { orderCount: 0, grossRevenue: 0, totalCommission: 0, totalEarning: 0 };
    entry.orderCount += 1;
    entry.grossRevenue += o.total;
    entry.totalCommission += o.commissionAmount || 0;
    entry.totalEarning += o.vendorEarning || 0;
    map.set(vendorId, entry);
  }
  return map;
};

const getPaidOutMap = async () => {
  const paidTransactions = await prisma.transaction.groupBy({
    by: ["vendorId"],
    where: { type: "PAYOUT", status: "COMPLETED" },
    _sum: { amount: true },
  });
  return new Map(paidTransactions.map((t) => [t.vendorId, t._sum.amount || 0]));
};

// GET /api/admin/finance/commissions
// Per-vendor commission + pending-payout summary.
export const getVendorCommissionSummary = async (req, res) => {
  try {
    const [earningsMap, paidOutMap, vendors] = await Promise.all([
      getVendorEarningsMap(),
      getPaidOutMap(),
      prisma.vendor.findMany({ select: { id: true, businessName: true, name: true, email: true } }),
    ]);

    const items = vendors
      .map((v) => {
        const earnings = earningsMap.get(v.id) || { orderCount: 0, grossRevenue: 0, totalCommission: 0, totalEarning: 0 };
        const alreadyPaidOut = paidOutMap.get(v.id) || 0;
        const pendingPayout = Number((earnings.totalEarning - alreadyPaidOut).toFixed(2));
        return {
          vendorId: v.id,
          vendorName: v.businessName || v.name,
          email: v.email,
          orderCount: earnings.orderCount,
          grossRevenue: Number(earnings.grossRevenue.toFixed(2)),
          totalCommission: Number(earnings.totalCommission.toFixed(2)),
          totalEarning: Number(earnings.totalEarning.toFixed(2)),
          alreadyPaidOut: Number(alreadyPaidOut.toFixed(2)),
          pendingPayout,
        };
      })
      // Only show vendors who've actually earned something — an empty
      // row for every never-sold vendor isn't useful in a finance view.
      .filter((v) => v.orderCount > 0)
      .sort((a, b) => b.pendingPayout - a.pendingPayout);

    const totals = items.reduce(
      (acc, v) => ({
        grossRevenue: acc.grossRevenue + v.grossRevenue,
        totalCommission: acc.totalCommission + v.totalCommission,
        pendingPayout: acc.pendingPayout + v.pendingPayout,
      }),
      { grossRevenue: 0, totalCommission: 0, pendingPayout: 0 }
    );

    return res.json({ success: true, data: { items, totals } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/admin/finance/payouts/batch
// body: { vendorIds: string[] }
// Pays out every listed vendor's current pendingPayout in one atomic batch.
export const processBatchPayout = async (req, res) => {
  try {
    const { vendorIds } = req.body;
    if (!Array.isArray(vendorIds) || vendorIds.length === 0) {
      return res.status(400).json({ success: false, message: "vendorIds must be a non-empty array" });
    }

    const [earningsMap, paidOutMap] = await Promise.all([getVendorEarningsMap(), getPaidOutMap()]);

    const payable = vendorIds
      .map((vendorId) => {
        const earnings = earningsMap.get(vendorId) || { totalEarning: 0 };
        const alreadyPaidOut = paidOutMap.get(vendorId) || 0;
        const amount = Number((earnings.totalEarning - alreadyPaidOut).toFixed(2));
        return { vendorId, amount };
      })
      // Skip vendors with nothing owed — batching shouldn't create
      // zero/negative-amount transactions.
      .filter((v) => v.amount > 0);

    if (payable.length === 0) {
      return res.status(400).json({
        success: false,
        message: "None of the selected vendors currently have a pending payout.",
      });
    }

    const totalAmount = Number(payable.reduce((sum, v) => sum + v.amount, 0).toFixed(2));

    const batch = await prisma.$transaction(async (tx) => {
      const createdBatch = await tx.payoutBatch.create({
        data: {
          status: "COMPLETED",
          totalAmount,
          vendorCount: payable.length,
          createdBy: req.admin.id,
          completedAt: new Date(),
        },
      });

      await tx.transaction.createMany({
        data: payable.map((v) => ({
          vendorId: v.vendorId,
          type: "PAYOUT",
          amount: v.amount,
          status: "COMPLETED",
          payoutBatchId: createdBatch.id,
          notes: `Batch payout #${createdBatch.id}`,
        })),
      });

      return createdBatch;
    });

    // Notify every paid vendor — best-effort, doesn't roll back the
    // payout if a notification fails.
    for (const v of payable) {
      await notifyVendor(v.vendorId, {
        title: "Payout processed",
        message: `Your payout of ₹${v.amount} has been processed.`,
        type: "PAYOUT_APPROVED",
      });
    }

    return res.json({
      success: true,
      data: { batchId: batch.id, vendorsPaid: payable.length, totalAmount },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/finance/payout-batches
export const listPayoutBatches = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const [items, total] = await Promise.all([
      prisma.payoutBatch.findMany({
        include: { Transaction: { include: { Vendor: { select: { businessName: true, name: true } } } } },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.payoutBatch.count(),
    ]);
    return res.json({ success: true, data: { items, total } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CSV export — no new dependency needed. CSV opens natively in Excel,
// Google Sheets, and every spreadsheet tool, so this covers the "CSV or
// Excel format" ask without adding an .xlsx-writing library. (A true
// native .xlsx export is a small follow-up if ever specifically needed —
// would use the `exceljs` package, not currently a backend dependency.)
// ==========================================

const toCsv = (rows, columns) => {
  const escape = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = columns.map((c) => escape(c.label)).join(",");
  const lines = rows.map((row) => columns.map((c) => escape(row[c.key])).join(","));
  return [header, ...lines].join("\n");
};

// GET /api/admin/finance/reports/export?type=commissions|transactions&format=csv
export const exportFinancialReport = async (req, res) => {
  try {
    const { type = "commissions" } = req.query;
    let csv, filename;

    if (type === "transactions") {
      const transactions = await prisma.transaction.findMany({
        include: { Vendor: { select: { businessName: true, name: true } } },
        orderBy: { createdAt: "desc" },
      });
      csv = toCsv(
        transactions.map((t) => ({
          id: t.id,
          vendor: t.Vendor?.businessName || t.Vendor?.name || "",
          type: t.type,
          amount: t.amount,
          status: t.status,
          payoutBatchId: t.payoutBatchId || "",
          createdAt: t.createdAt.toISOString(),
        })),
        [
          { key: "id", label: "Transaction ID" },
          { key: "vendor", label: "Vendor" },
          { key: "type", label: "Type" },
          { key: "amount", label: "Amount (INR)" },
          { key: "status", label: "Status" },
          { key: "payoutBatchId", label: "Payout Batch ID" },
          { key: "createdAt", label: "Date" },
        ]
      );
      filename = `foodmitra-transactions-${Date.now()}.csv`;
    } else {
      // Reuse the exact same aggregation as the on-screen summary so the
      // export always matches what the admin sees in the UI.
      const [earningsMap, paidOutMap, vendors] = await Promise.all([
        getVendorEarningsMap(),
        getPaidOutMap(),
        prisma.vendor.findMany({ select: { id: true, businessName: true, name: true } }),
      ]);
      const rows = vendors
        .map((v) => {
          const earnings = earningsMap.get(v.id) || { orderCount: 0, grossRevenue: 0, totalCommission: 0, totalEarning: 0 };
          const alreadyPaidOut = paidOutMap.get(v.id) || 0;
          return {
            vendor: v.businessName || v.name,
            orderCount: earnings.orderCount,
            grossRevenue: earnings.grossRevenue.toFixed(2),
            totalCommission: earnings.totalCommission.toFixed(2),
            totalEarning: earnings.totalEarning.toFixed(2),
            alreadyPaidOut: alreadyPaidOut.toFixed(2),
            pendingPayout: (earnings.totalEarning - alreadyPaidOut).toFixed(2),
          };
        })
        .filter((v) => v.orderCount > 0);

      csv = toCsv(rows, [
        { key: "vendor", label: "Vendor" },
        { key: "orderCount", label: "Delivered Orders" },
        { key: "grossRevenue", label: "Gross Revenue (INR)" },
        { key: "totalCommission", label: "Platform Commission (INR)" },
        { key: "totalEarning", label: "Vendor Earning (INR)" },
        { key: "alreadyPaidOut", label: "Already Paid Out (INR)" },
        { key: "pendingPayout", label: "Pending Payout (INR)" },
      ]);
      filename = `foodmitra-commission-summary-${Date.now()}.csv`;
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
