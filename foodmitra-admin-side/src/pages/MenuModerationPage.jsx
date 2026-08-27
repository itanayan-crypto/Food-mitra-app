import React, { useState } from "react";
import toast from "react-hot-toast";
import { Flag, Check, X, Search } from "lucide-react";
import { useAdminProducts, useModerateProduct } from "../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from "../components/Common";

const FILTERS = [
  { value: "", label: "All" },
  { value: "APPROVED", label: "Approved" },
  { value: "FLAGGED", label: "Flagged" },
  { value: "REJECTED", label: "Rejected" },
];

export default function MenuModerationPage() {
  const [moderationStatus, setModerationStatus] = useState("");
  const [search, setSearch] = useState("");
  const [noteDrafts, setNoteDrafts] = useState({});

  const { data, isLoading, isError } = useAdminProducts(
    moderationStatus ? { moderationStatus } : {}
  );
  const moderate = useModerateProduct();

  const items = data?.items || [];
  const filtered = search
    ? items.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.Restaurant?.name?.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  const handleAction = async (id, action) => {
    try {
      await moderate.mutateAsync({ id, action, notes: noteDrafts[id] || "" });
      toast.success(
        action === "approve"
          ? "Product approved — visible to customers again."
          : action === "flag"
          ? "Product flagged — hidden from customers until reviewed."
          : "Product rejected — hidden from customers."
      );
      setNoteDrafts((prev) => ({ ...prev, [id]: "" }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Menu Moderation</h1>
        <p className="text-slate-400">
          Review vendor menu items across the platform. Flagging or rejecting a
          product hides it from customers immediately.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setModerationStatus(f.value)}
              className={`text-xs font-bold px-3.5 py-2 rounded-xl transition-colors ${
                moderationStatus === f.value
                  ? "bg-[#f97316] text-white"
                  : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or restaurant..."
            className="bg-transparent border-0 outline-none w-full text-xs placeholder-slate-400 text-slate-700"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading menu items..." />
      ) : isError ? (
        <ErrorState message="Check the /admin/products endpoint." />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState label="No menu items match this filter." />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <Card key={p.id} className="!p-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={p.image || "https://placehold.co/80x80?text=No+Image"}
                  alt={p.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-slate-800">{p.name}</p>
                    <StatusBadge status={p.moderationStatus} />
                  </div>
                  <p className="text-slate-400">
                    {p.Restaurant?.name || "Unknown restaurant"} · {p.Category?.name || "Uncategorized"} · ₹{p.price}
                  </p>
                  {p.moderationNotes && (
                    <p className="text-amber-600 mt-1 italic">
                      Last note: "{p.moderationNotes}"
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:w-64 shrink-0">
                  <input
                    value={noteDrafts[p.id] || ""}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    placeholder="Reason (shown to vendor)..."
                    className="px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(p.id, "approve")}
                      disabled={moderate.isPending}
                      title="Approve"
                      className="flex-1 flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold py-2 rounded-xl disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(p.id, "flag")}
                      disabled={moderate.isPending}
                      title="Flag for review"
                      className="flex-1 flex items-center justify-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold py-2 rounded-xl disabled:opacity-60"
                    >
                      <Flag className="w-3.5 h-3.5" /> Flag
                    </button>
                    <button
                      onClick={() => handleAction(p.id, "reject")}
                      disabled={moderate.isPending}
                      title="Reject"
                      className="flex-1 flex items-center justify-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold py-2 rounded-xl disabled:opacity-60"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
