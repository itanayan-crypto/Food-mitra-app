import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Ban, CheckCircle2, Flag, MapPin, Star } from "lucide-react";
import { useAdminUserDetail, useToggleUserBlock, useToggleReviewFlag } from "../../api/hooks";
import { Card, LoadingState, ErrorState, StatusBadge, EmptyState } from "../../components/Common";

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ordersPage, setOrdersPage] = useState(1);
  const { data: user, isLoading, isError } = useAdminUserDetail(id, ordersPage);
  const toggleBlock = useToggleUserBlock();
  const [reason, setReason] = useState("");

  if (isLoading) return <LoadingState label="Loading user..." />;
  if (isError || !user) return <ErrorState message="Couldn't load this user. Check the /admin/users/:id endpoint." />;

  const handleToggle = async () => {
    try {
      await toggleBlock.mutateAsync({ id, blocked: !user.blocked, reason });
      toast.success(user.blocked ? "User unblocked" : "User blocked");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const orders = user.recentOrders?.items || [];
  const ordersTotal = user.recentOrders?.total || 0;
  const ordersLimit = user.recentOrders?.limit || 10;
  const hasMoreOrders = ordersPage * ordersLimit < ordersTotal;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center space-x-1.5 text-slate-500 hover:text-slate-700 font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">{user.name}</h1>
          <p className="text-slate-400">{user.email} · {user.phone || "no phone on file"}</p>
        </div>
        <StatusBadge status={user.blocked ? "BLOCKED" : "ACTIVE"} />
      </div>

      <Card>
        <dl className="grid sm:grid-cols-2 gap-4">
          <Field label="City" value={user.city} />
          <Field label="Address" value={user.address} />
          <Field label="Joined" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"} />
          <Field label="Total Orders" value={user.totalOrders} />
          <Field label="Lifetime Spend" value={user.totalSpend != null ? `₹${user.totalSpend}` : "—"} />
        </dl>
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3">{user.blocked ? "Unblock this user" : "Block this user"}</h2>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (optional)..."
          rows={2}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400 mb-4"
        />
        <button
          onClick={handleToggle}
          disabled={toggleBlock.isPending}
          className={`flex items-center space-x-2 font-bold px-4 py-2.5 rounded-xl text-white disabled:opacity-60 ${
            user.blocked ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-500 hover:bg-red-600"
          }`}
        >
          {user.blocked ? <CheckCircle2 className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
          <span>{user.blocked ? "Unblock User" : "Block User"}</span>
        </button>
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#f97316]" />
          Address Book
        </h2>
        {(user.addresses || []).length === 0 ? (
          <EmptyState label="No saved addresses." />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {user.addresses.map((a) => (
              <div key={a.id} className="p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-slate-700">{a.label || a.addressType}</span>
                  {a.isDefault && (
                    <span className="text-[9px] font-bold text-[#f97316] bg-orange-50 px-1.5 py-0.5 rounded uppercase">Default</span>
                  )}
                </div>
                <p className="text-slate-500">
                  {[a.addressLine1, a.addressLine2, a.city, a.state, a.postalCode].filter(Boolean).join(", ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3">Order History</h2>
        {orders.length === 0 ? (
          <EmptyState label="No orders yet." />
        ) : (
          <>
            <div className="space-y-2">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="font-semibold text-slate-700">#{o.orderNumber || o.id} · {o.restaurantName}</p>
                    <p className="text-slate-400">{new Date(o.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-700">₹{o.totalAmount}</p>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                disabled={ordersPage === 1}
                className="text-slate-500 font-semibold disabled:opacity-30"
              >
                ← Previous
              </button>
              <span className="text-slate-400">Page {ordersPage}</span>
              <button
                onClick={() => setOrdersPage((p) => p + 1)}
                disabled={!hasMoreOrders}
                className="text-[#f97316] font-semibold disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </>
        )}
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3">Reviews</h2>
        {(user.reviews || []).length === 0 ? (
          <EmptyState label="No reviews written yet." />
        ) : (
          <div className="space-y-2">
            {user.reviews.map((r) => (
              <ReviewFlagRow key={r.id} review={r} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function ReviewFlagRow({ review }) {
  const toggleFlag = useToggleReviewFlag();
  const [reason, setReason] = useState("");

  const handleFlag = async (flagged) => {
    try {
      await toggleFlag.mutateAsync({ id: review.id, flagged, reason });
      toast.success(flagged ? "Review flagged" : "Review unflagged");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className={`p-3 rounded-xl border ${review.isFlagged ? "border-red-200 bg-red-50/40" : "border-slate-100"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 mb-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
            ))}
            <span className="text-slate-400 ml-2">{review.restaurantName}</span>
          </div>
          <p className="text-slate-700">{review.comment || <span className="text-slate-400 italic">No comment</span>}</p>
          {review.isFlagged && (
            <p className="text-red-600 font-semibold mt-1">⚑ Flagged{review.flagReason ? `: ${review.flagReason}` : ""}</p>
          )}
        </div>
        <div className="shrink-0">
          {review.isFlagged ? (
            <button onClick={() => handleFlag(false)} disabled={toggleFlag.isPending} className="text-slate-500 font-semibold hover:underline disabled:opacity-50">
              Unflag
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason"
                className="w-24 px-2 py-1 rounded-lg border border-slate-200 outline-none text-slate-700 placeholder-slate-400"
              />
              <button
                onClick={() => handleFlag(true)}
                disabled={toggleFlag.isPending}
                className="flex items-center gap-1 text-red-500 font-semibold hover:underline disabled:opacity-50"
              >
                <Flag className="w-3.5 h-3.5" />
                Flag
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-slate-400 font-medium mb-0.5">{label}</dt>
      <dd className="text-slate-700 font-semibold">{value ?? "—"}</dd>
    </div>
  );
}
