import React from "react";
import { Loader2, Inbox, AlertTriangle } from "lucide-react";

export function LoadingState({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <Loader2 className="w-6 h-6 animate-spin mb-2" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong. Please try again." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-red-500">
      <AlertTriangle className="w-6 h-6 mb-2" />
      <span className="text-xs font-medium">{message}</span>
    </div>
  );
}

export function EmptyState({ label = "Nothing to show here yet." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <Inbox className="w-6 h-6 mb-2" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  ACTIVE: "bg-emerald-100 text-emerald-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  PAID: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  FLAGGED: "bg-amber-100 text-amber-700",
  CANCELLED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-red-100 text-red-700",
  BLOCKED: "bg-red-100 text-red-700",
  PREPARING: "bg-blue-100 text-blue-700",
  OUT_FOR_DELIVERY: "bg-blue-100 text-blue-700",
  PROCESSED: "bg-emerald-100 text-emerald-700",
  REFUNDED: "bg-blue-100 text-blue-700",
  PARTIALLY_REFUNDED: "bg-amber-100 text-amber-700",
  DEFAULT: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ status }) {
  const key = (status || "").toUpperCase();
  const cls = STATUS_STYLES[key] || STATUS_STYLES.DEFAULT;
  return (
    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide ${cls}`}>
      {status?.replace(/_/g, " ") || "—"}
    </span>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-5 ${className}`}>
      {children}
    </div>
  );
}
