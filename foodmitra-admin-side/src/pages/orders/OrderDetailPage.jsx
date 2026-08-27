import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ShieldAlert, IndianRupee } from "lucide-react";
import {
  useAdminOrderDetail,
  useOverrideOrderStatus,
  useAdminOrderRefunds,
  useProcessOrderRefund,
} from "../../api/hooks";
import { Card, LoadingState, ErrorState, StatusBadge } from "../../components/Common";

const STATUS_OPTIONS = ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"];

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: order, isLoading, isError } = useAdminOrderDetail(id);
  const { data: refunds } = useAdminOrderRefunds(id);

  if (isLoading) return <LoadingState label="Loading order..." />;
  if (isError || !order) return <ErrorState message="Couldn't load this order. Check the /admin/orders/:id endpoint." />;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center space-x-1.5 text-slate-500 hover:text-slate-700 font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Order #{order.id}</h1>
          <p className="text-slate-400">{order.restaurantName} · {order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.paymentStatus} />
          <StatusBadge status={order.status} />
        </div>
      </div>

      <Card>
        <dl className="grid sm:grid-cols-2 gap-4">
          <Field label="Customer" value={order.customerName} />
          <Field label="Phone" value={order.customerPhone} />
          <Field label="Driver" value={order.driverName} />
          <Field label="Driver Phone" value={order.driverPhone} />
          <Field label="Payment" value={order.paymentMethod} />
          <Field label="Total Amount" value={order.totalAmount != null ? `₹${order.totalAmount}` : "—"} />
        </dl>
        {order.adminOverriddenAt && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-2 text-amber-700 bg-amber-50 rounded-xl p-3">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Status was force-overridden by an admin on {new Date(order.adminOverriddenAt).toLocaleString()}
              {order.adminOverrideReason ? `: "${order.adminOverrideReason}"` : "."}
            </p>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3">Items</h2>
        {(order.items || []).length === 0 ? (
          <p className="text-slate-400">No item details available.</p>
        ) : (
          <div className="space-y-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <span className="text-slate-700 font-medium">{item.name} × {item.quantity}</span>
                <span className="font-bold text-slate-700">₹{item.price}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <OverridePanel order={order} />
      <RefundPanel order={order} refunds={refunds} />
    </div>
  );
}

function OverridePanel({ order }) {
  const [status, setStatus] = useState(order.status);
  const [reason, setReason] = useState("");
  const override = useOverrideOrderStatus();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === order.status) {
      toast.error("Pick a different status to override to.");
      return;
    }
    try {
      await override.mutateAsync({ id: order.id, status, reason: reason.trim() });
      toast.success(`Order forced to "${status.replace(/_/g, " ")}".`);
      setReason("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Override failed");
    }
  };

  return (
    <Card>
      <div className="flex items-center gap-2 mb-1">
        <ShieldAlert className="w-4 h-4 text-amber-600" />
        <h2 className="font-bold text-slate-800">Force Override Status</h2>
      </div>
      <p className="text-slate-400 mb-4">
        Directly set this order's status, bypassing the normal vendor/driver flow. Use for stuck orders or ones marked wrong.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 sm:items-end">
        <div className="flex-1">
          <label className="block text-slate-500 font-semibold mb-1">New status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <div className="flex-[2]">
          <label className="block text-slate-500 font-semibold mb-1">Reason (logged, shown to vendor)</label>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Driver confirmed delivery by phone, app was never updated"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
          />
        </div>
        <button
          type="submit"
          disabled={override.isPending}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded-xl disabled:opacity-60 shrink-0"
        >
          {override.isPending ? "Overriding..." : "Override"}
        </button>
      </form>
    </Card>
  );
}

function RefundPanel({ order, refunds }) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const processRefund = useProcessOrderRefund();

  const canRefund = order.paymentStatus === "PAID" || order.paymentStatus === "PARTIALLY_REFUNDED";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      toast.error("Enter a valid refund amount.");
      return;
    }
    try {
      await processRefund.mutateAsync({ id: order.id, amount: value, reason: reason.trim() });
      toast.success(`₹${value} refunded.`);
      setAmount("");
      setReason("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Refund failed");
    }
  };

  return (
    <Card>
      <div className="flex items-center gap-2 mb-1">
        <IndianRupee className="w-4 h-4 text-[#f97316]" />
        <h2 className="font-bold text-slate-800">Refunds</h2>
      </div>
      <p className="text-slate-400 mb-4">
        Process a partial or full refund against this order's payment.
      </p>

      {!canRefund ? (
        <p className="text-slate-400 bg-slate-50 rounded-xl p-3">
          This order has no completed (PAID) payment yet, so there's nothing to refund.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 sm:items-end mb-4">
          <div className="w-full sm:w-40">
            <label className="block text-slate-500 font-semibold mb-1">Amount (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={String(order.totalAmount)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
            />
          </div>
          <div className="flex-1">
            <label className="block text-slate-500 font-semibold mb-1">Reason</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Missing items, customer complaint"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
            />
          </div>
          <button
            type="submit"
            disabled={processRefund.isPending}
            className="bg-[#f97316] hover:bg-[#ea580c] text-white font-bold px-4 py-2 rounded-xl disabled:opacity-60 shrink-0"
          >
            {processRefund.isPending ? "Processing..." : "Process Refund"}
          </button>
        </form>
      )}

      {refunds && refunds.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          {refunds.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-1.5">
              <div>
                <span className="font-semibold text-slate-700">₹{r.amount}</span>
                {r.reason && <span className="text-slate-400"> — {r.reason}</span>}
                <p className="text-slate-400">{new Date(r.createdAt).toLocaleString()}</p>
              </div>
              <StatusBadge status={r.refundStatus} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-slate-400 font-medium mb-0.5">{label}</dt>
      <dd className="text-slate-700 font-semibold">{value || "—"}</dd>
    </div>
  );
}
