import React, { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAdminPlatformReport, useAdminVendorPerformanceReport } from "../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState } from "../components/Common";

const TIMEFRAMES = ["weekly", "monthly", "yearly"];

export default function ReportsPage() {
  const [timeframe, setTimeframe] = useState("monthly");
  const { data: platform, isLoading: loadingPlatform, isError: errorPlatform } = useAdminPlatformReport(timeframe);
  const { data: vendorPerf, isLoading: loadingVendors } = useAdminVendorPerformanceReport();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Reports</h1>
          <p className="text-slate-400">Vendor onboarding, orders and revenue across the platform</p>
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {TIMEFRAMES.map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all ${
                timeframe === t ? "bg-white text-[#f97316] shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <h2 className="font-bold text-slate-800 mb-4">Platform Revenue</h2>
        {loadingPlatform ? (
          <LoadingState />
        ) : errorPlatform ? (
          <ErrorState message="Check the /admin/reports/platform endpoint." />
        ) : !platform?.revenueByPeriod?.length ? (
          <EmptyState label="No report data yet." />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={platform.revenueByPeriod}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="revenue" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-4">Top Performing Vendors</h2>
        {loadingVendors ? (
          <LoadingState />
        ) : !vendorPerf?.length ? (
          <EmptyState label="No vendor performance data yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="py-2.5 font-semibold">Vendor</th>
                  <th className="py-2.5 font-semibold">Orders</th>
                  <th className="py-2.5 font-semibold">Revenue</th>
                  <th className="py-2.5 font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody>
                {vendorPerf.map((v) => (
                  <tr key={v.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 font-semibold text-slate-700">{v.businessName}</td>
                    <td className="py-3 text-slate-500">{v.totalOrders}</td>
                    <td className="py-3 font-bold text-slate-700">₹{v.totalRevenue}</td>
                    <td className="py-3 text-slate-500">{v.avgRating?.toFixed(1) ?? "—"} ★</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
