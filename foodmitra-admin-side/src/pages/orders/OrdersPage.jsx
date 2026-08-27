import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronRight, Clock } from "lucide-react";
import { useAdminOrders } from "../../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from "../../components/Common";

const STATUS_FILTERS = ["ALL", "PENDING", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

function formatMinutes(mins) {
  if (mins == null) return "";
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

export default function OrdersPage() {
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [stuckOnly, setStuckOnly] = useState(false);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useAdminOrders({
    // Order.status is stored lowercase ("pending", "out_for_delivery", ...)
    // — the filter chips are uppercase for display, so lowercase before
    // sending or the backend `where: { status }` never matches anything.
    status: status === "ALL" ? undefined : status.toLowerCase(),
    search: search || undefined,
    ...(stuckOnly && { stuck: true, stuckMinutes: 120 }),
  });
  const orders = data?.items || data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Orders</h1>
        <p className="text-slate-400">Every order placed across all restaurants on the platform</p>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-4">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit overflow-x-auto">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
                  status === s ? "bg-white text-[#f97316] shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {s.replace(/_/g, " ")}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStuckOnly((v) => !v)}
              title="Orders sitting in an active status for over 2 hours without an update"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${
                stuckOnly ? "bg-red-500 text-white" : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Stuck Orders (2h+)
            </button>
            <div className="flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-xl w-full sm:w-64 text-slate-500">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, restaurant..."
                className="bg-transparent border-0 outline-none w-full placeholder-slate-400 text-slate-700"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <LoadingState label="Loading orders..." />
        ) : isError ? (
          <ErrorState />
        ) : orders.length === 0 ? (
          <EmptyState label={stuckOnly ? "No stuck orders right now — everything's moving." : "No orders found."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="py-2.5 font-semibold">Order ID</th>
                  <th className="py-2.5 font-semibold">Restaurant</th>
                  <th className="py-2.5 font-semibold">Customer</th>
                  <th className="py-2.5 font-semibold">Amount</th>
                  <th className="py-2.5 font-semibold">Placed</th>
                  {stuckOnly && <th className="py-2.5 font-semibold">Stuck for</th>}
                  <th className="py-2.5 font-semibold">Status</th>
                  <th className="py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => navigate(`/admin/orders/${o.id}`)}
                    className="border-b border-slate-50 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 font-semibold text-slate-700">#{o.id}</td>
                    <td className="py-3 text-slate-500">{o.restaurantName}</td>
                    <td className="py-3 text-slate-500">{o.customerName}</td>
                    <td className="py-3 font-bold text-slate-700">₹{o.totalAmount}</td>
                    <td className="py-3 text-slate-500">{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—"}</td>
                    {stuckOnly && (
                      <td className="py-3 font-bold text-red-600">{formatMinutes(o.minutesInStatus)}</td>
                    )}
                    <td className="py-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-right"><ChevronRight className="w-4 h-4 text-slate-300" /></td>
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
