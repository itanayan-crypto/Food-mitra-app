import React, { useState } from "react";
import { useCoupons, useCreateCoupon } from "../api/hooks";
import { Plus, X, Ticket, Calendar, AlertCircle } from "lucide-react";
export default function CouponsView({
  restaurantId
}) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderValue, setMinOrderValue] = useState(200);
  const [usageLimit, setUsageLimit] = useState(100);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const {
    data: coupons,
    isLoading,
    refetch
  } = useCoupons(restaurantId);
  const createMutation = useCreateCoupon();
  const handleOpenAddModal = () => {
    setCode("");
    setDiscountType("PERCENTAGE");
    setDiscountValue(15);
    setMinOrderValue(300);
    setUsageLimit(150);
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    setStartDate(today.toISOString().split("T")[0]);
    setEndDate(nextMonth.toISOString().split("T")[0]);
    setIsAddModalOpen(true);
  };
  const handleSubmit = e => {
    e.preventDefault();
    setErrorMsg("");
    if (!code.trim()) return;
    createMutation.mutate({
      restaurantId,
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue),
      usageLimit: Number(usageLimit),
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    }, {
      onSuccess: res => {
        if (res.success) {
          setIsAddModalOpen(false);
          refetch();
        } else {
          setErrorMsg(res.message || "Failed to create coupon");
        }
      },
      onError: err => {
        setErrorMsg(err.response?.data?.message || "An error occurred");
      }
    });
  };
  const formatINR = value => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Offers & Coupons</h1>
          <p className="text-xs text-neutral-400">Launch marketing coupons, manage flat rates, and increase kitchen traffic.</p>
        </div>
        <button onClick={handleOpenAddModal} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg shadow-emerald-950/40 transition-all">
          <Plus className="w-4 h-4" />
          <span>Launch Promo Code</span>
        </button>
      </div>

      {/* List of active campaigns */}
      {isLoading ? <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div> : coupons && coupons.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {coupons.map(c => <div key={c.id} className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between hover:border-neutral-700 transition-colors">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center font-bold tracking-widest uppercase text-xs border border-emerald-500/10">
                    <Ticket className="w-4 h-4 mr-1.5" />
                    <span>{c.code}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${c.status === "ACTIVE" ? "bg-emerald-950 text-emerald-400 border border-emerald-900/30" : "bg-neutral-950 text-neutral-500"}`}>
                    {c.status}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white">
                    {c.discountType === "PERCENTAGE" ? `${c.discountValue}% Flat Discount` : `${formatINR(c.discountValue)} Off Entire Bill`}
                  </h3>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Min order value requirement: <span className="font-bold text-neutral-200">{formatINR(c.minOrderValue)}</span>.
                  </p>
                </div>
              </div>

              {/* Stats Footer */}
              <div className="mt-5 pt-3.5 border-t border-neutral-800/60 flex items-center justify-between text-[11px]">
                <span className="text-neutral-500">
                  Usages: <span className="font-bold text-white font-mono">{c.usageCount} / {c.usageLimit}</span>
                </span>
                <span className="text-neutral-500 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-neutral-600" />
                  <span>Ends {new Date(c.endDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short"
              })}</span>
                </span>
              </div>
            </div>)}
        </div> : <div className="p-12 text-center text-neutral-500 text-xs bg-neutral-900 border border-neutral-800 rounded-2xl">
          No active coupon campaigns are logged in the platform.
        </div>}

      {/* Add Coupon Modal */}
      {isAddModalOpen && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl text-xs text-neutral-200">
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <span className="font-bold text-white text-sm">Launch Promo Code</span>
              <button onClick={() => setIsAddModalOpen(false)} className="text-neutral-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Coupon Code (Uppercase)</label>
                <input type="text" required placeholder="e.g. WELCOME50" value={code} onChange={e => setCode(e.target.value.toUpperCase())} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors font-mono tracking-widest font-bold" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Discount Type</label>
                  <select value={discountType} onChange={e => setDiscountType(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors">
                    <option value="PERCENTAGE">PERCENTAGE (%)</option>
                    <option value="FLAT">FLAT AMOUNT (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Discount Value</label>
                  <input type="number" required value={discountValue} onChange={e => setDiscountValue(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Min Order Value (₹)</label>
                  <input type="number" required value={minOrderValue} onChange={e => setMinOrderValue(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Usage Limit</label>
                  <input type="number" required value={usageLimit} onChange={e => setUsageLimit(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Start Date</label>
                  <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Expiry Date</label>
                  <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                Launch Coupon
              </button>
            </form>
          </div>
        </div>}
    </div>;
}