import React from "react";
import { Store, Users, ShoppingBag, IndianRupee, ShieldCheck, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAdminDashboardStats } from "../api/hooks";
import { Card, LoadingState, ErrorState } from "../components/Common";

function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <Card className="flex items-center space-x-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tint}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-slate-400 font-medium">{label}</p>
        <p className="text-lg font-bold text-slate-800">{value}</p>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError } = useAdminDashboardStats();

  if (isLoading) return <LoadingState label="Loading dashboard..." />;
  if (isError) return <ErrorState message="Couldn't load dashboard stats. Check that the backend /admin/dashboard/stats endpoint is running." />;

  const stats = data || {};
  const revenueTrend = stats.revenueTrend || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Platform Overview</h1>
        <p className="text-slate-400">Real-time snapshot across all vendors, users and orders</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Store} label="Total Vendors" value={stats.totalVendors ?? "—"} tint="bg-emerald-100 text-emerald-600" />
        <StatCard icon={ShieldCheck} label="Pending Verification" value={stats.pendingVendors ?? "—"} tint="bg-amber-100 text-amber-600" />
        <StatCard icon={Users} label="Total Users" value={stats.totalUsers ?? "—"} tint="bg-blue-100 text-blue-600" />
        <StatCard icon={ShoppingBag} label="Orders Today" value={stats.ordersToday ?? "—"} tint="bg-purple-100 text-purple-600" />
        <StatCard icon={IndianRupee} label="Revenue Today" value={stats.revenueToday != null ? `₹${stats.revenueToday}` : "—"} tint="bg-rose-100 text-rose-600" />
        <StatCard icon={TrendingUp} label="Active Orders" value={stats.activeOrders ?? "—"} tint="bg-teal-100 text-teal-600" />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-800">Revenue Trend</h2>
        </div>
        {revenueTrend.length === 0 ? (
          <p className="text-slate-400 text-center py-10">No revenue data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueTrend}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-bold text-slate-800 mb-4">Recent Orders</h2>
          {(stats.recentOrders || []).length === 0 ? (
            <p className="text-slate-400 text-center py-8">No recent orders.</p>
          ) : (
            <div className="space-y-2">
              {stats.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="font-semibold text-slate-700">#{o.id}</p>
                    <p className="text-slate-400">{o.restaurantName}</p>
                  </div>
                  <span className="font-bold text-slate-700">₹{o.totalAmount}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <h2 className="font-bold text-slate-800 mb-4">Latest Vendor Applications</h2>
          {(stats.latestVendorApplications || []).length === 0 ? (
            <p className="text-slate-400 text-center py-8">No pending applications.</p>
          ) : (
            <div className="space-y-2">
              {stats.latestVendorApplications.map((v) => (
                <div key={v.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="font-semibold text-slate-700">{v.businessName}</p>
                    <p className="text-slate-400">{v.city}</p>
                  </div>
                  <span className="text-amber-600 font-bold">{v.status}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
