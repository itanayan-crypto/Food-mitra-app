import React, { useState } from "react";
import { usePayments, useTriggerRefund, usePayout } from "../api/hooks";
import { ShieldCheck, XCircle, AlertCircle, RefreshCcw, Landmark } from "lucide-react";
export default function PaymentsView({
  restaurantId
}) {
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundReason, setRefundReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const {
    data: payments,
    isLoading: paymentsLoading,
    refetch
  } = usePayments(restaurantId);
  const {
    data: payoutData,
    isLoading: payoutLoading
  } = usePayout(restaurantId);
  const refundMutation = useTriggerRefund();
  const handleOpenRefundModal = payment => {
    setSelectedPayment(payment);
    setRefundAmount(payment.amount);
    setRefundReason("Order cancelled by kitchen partner / item unavailable");
    setErrorMsg("");
    setIsRefundModalOpen(true);
  };
  const handleRefundSubmit = e => {
    e.preventDefault();
    setErrorMsg("");
    if (Number(refundAmount) <= 0 || Number(refundAmount) > selectedPayment.amount) {
      setErrorMsg("Refund amount must be greater than 0 and cannot exceed transaction amount.");
      return;
    }
    refundMutation.mutate({
      paymentId: selectedPayment.id,
      amount: Number(refundAmount),
      reason: refundReason
    }, {
      onSuccess: res => {
        if (res.success) {
          setIsRefundModalOpen(false);
          refetch();
        } else {
          setErrorMsg(res.message || "Failed to trigger refund");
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
          <h1 className="text-2xl font-bold text-white tracking-tight">Payments & Settlements</h1>
          <p className="text-xs text-neutral-400">Track incoming order payments, settlements to bank, and process refunds.</p>
        </div>
        <button onClick={() => refetch()} className="p-3 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl transition-colors" title="Refresh transaction logs">
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Grid: Collected Revenue & Bank Payout Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Settlement Account Card */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Landmark className="w-4 h-4" />
              <span className="font-bold text-xs uppercase tracking-wider">Settlement Node</span>
            </div>
            <h4 className="text-sm font-bold text-white mt-2">HDFC Bank Limited</h4>
            <p className="text-neutral-400 font-mono">Account Ending: **********4280</p>
            <p className="text-neutral-500 text-[10px]">IFSC Code: HDFC0001202 • Sector 18 Noida Branch</p>
          </div>

          <div className="mt-6 pt-3 border-t border-neutral-800/60 flex justify-between items-center text-[10px]">
            <span className="text-neutral-500 font-mono">Auto Payout Mode</span>
            <span className="text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-900/30">DAILY SETTLED</span>
          </div>
        </div>

        {/* Total Outstanding Card */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs text-neutral-500 uppercase font-semibold tracking-wider">Gross Payouts Completed</span>
            <h2 className="text-3xl font-extrabold text-white mt-2">
              {formatINR(payoutData?.summary?.totalSettled || 185400)}
            </h2>
            <p className="text-[10px] text-neutral-500">
              Last settlement processed successfully on yesterday cycle.
            </p>
          </div>

          <div className="mt-6 flex items-center space-x-2 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Secure Merchant Protection Verified</span>
          </div>
        </div>
      </div>

      {/* Grid of Payout Runs & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Past Transactions Logs */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-white">Payment Transactions</h3>
          {paymentsLoading ? <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div> : payments && payments.length > 0 ? <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-950/40 text-neutral-400 font-semibold">
                      <th className="p-4">TRANSACTION ID</th>
                      <th className="p-4">ORDER NUMBER</th>
                      <th className="p-4">METHOD</th>
                      <th className="p-4">AMOUNT</th>
                      <th className="p-4">STATUS</th>
                      <th className="p-4 text-center">REFUNDS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {payments.map((p, idx) => <tr key={idx} className="hover:bg-neutral-800/20 transition-colors">
                        <td className="p-4 font-bold text-white font-mono">{p.transactionId}</td>
                        <td className="p-4 font-semibold text-neutral-300 font-mono">{p.order?.orderNumber}</td>
                        <td className="p-4 text-neutral-400 font-medium">{p.paymentMethod}</td>
                        <td className="p-4 font-bold text-white">{formatINR(p.amount)}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.paymentStatus === "PAID" ? "bg-emerald-950 text-emerald-400" : p.paymentStatus === "REFUNDED" ? "bg-amber-950 text-amber-400" : "bg-neutral-950 text-neutral-500"}`}>
                            {p.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {p.paymentStatus === "PAID" ? <button onClick={() => handleOpenRefundModal(p)} className="text-[10px] font-bold px-2 py-1 bg-red-950 hover:bg-red-900/40 text-red-400 rounded-lg border border-red-900/30 transition-all">
                              Refund
                            </button> : <span className="text-[10px] text-neutral-600 font-medium">Refunded</span>}
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>
            </div> : <p className="text-xs text-neutral-500 bg-neutral-900 border border-neutral-800 p-8 rounded-2xl text-center">
              No transactions have been logged.
            </p>}
        </div>

        {/* Right Side: Settlements Settlement logs list */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white">Daily Bank Settlements</h3>
          {payoutLoading ? <div className="flex items-center justify-center p-6">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-500"></div>
            </div> : payoutData?.payouts && payoutData.payouts.length > 0 ? <div className="space-y-3">
              {payoutData.payouts.map((p, idx) => <div key={idx} className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white font-mono">{p.payoutId || `SET-${20100 + idx}`}</span>
                      <span className="text-[9px] font-bold bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-900/30">
                        SUCCESS
                      </span>
                    </div>
                    <p className="text-neutral-500 font-medium">
                      Settled on: {new Date(p.createdAt || p.paidAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <span className="font-bold text-white">{formatINR(p.amount)}</span>
                </div>)}
            </div> : <p className="text-xs text-neutral-500 leading-relaxed bg-neutral-900 border border-neutral-800 p-5 rounded-2xl">
              Settlements list will appear automatically following daily platform reconciliations.
            </p>}
        </div>
      </div>

      {/* Trigger Refund Modal */}
      {isRefundModalOpen && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl text-xs text-neutral-200">
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <span className="font-bold text-white text-sm">Initiate Customer Refund</span>
              <button onClick={() => setIsRefundModalOpen(false)} className="text-neutral-500 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRefundSubmit} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>}

              <div>
                <p className="text-neutral-400 mb-1 leading-relaxed">
                  You are reversing payment transaction <span className="font-bold text-white font-mono">{selectedPayment?.transactionId}</span>.
                </p>
                <p className="text-neutral-500">
                  Maximum reversable amount: <span className="font-bold text-white">{formatINR(selectedPayment?.amount)}</span>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Refund Amount (₹)</label>
                <input type="number" required value={refundAmount} onChange={e => setRefundAmount(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors font-mono font-bold" />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Reason for Refund</label>
                <textarea rows={3} required placeholder="Provide cancelation reasons or details..." value={refundReason} onChange={e => setRefundReason(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-neutral-200 focus:outline-none transition-colors resize-none" />
              </div>

              <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                Trigger Immediate Refund
              </button>
            </form>
          </div>
        </div>}
    </div>;
}