import React from "react";
import toast from "react-hot-toast";
import { useAdminTransactions, useApproveVendorPayout } from "../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from "../components/Common";

export default function TransactionsPage() {
  const { data, isLoading, isError } = useAdminTransactions();
  const approvePayout = useApproveVendorPayout();
  const transactions = data?.items || data || [];

  const handleApprove = async (id) => {
    try {
      await approvePayout.mutateAsync({ id });
      toast.success("Payout approved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Transactions</h1>
        <p className="text-slate-400">Platform-wide payments and vendor payout settlements</p>
      </div>

      <Card>
        {isLoading ? (
          <LoadingState label="Loading transactions..." />
        ) : isError ? (
          <ErrorState message="Check the /admin/transactions endpoint." />
        ) : transactions.length === 0 ? (
          <EmptyState label="No transactions yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="py-2.5 font-semibold">Txn ID</th>
                  <th className="py-2.5 font-semibold">Vendor</th>
                  <th className="py-2.5 font-semibold">Type</th>
                  <th className="py-2.5 font-semibold">Amount</th>
                  <th className="py-2.5 font-semibold">Date</th>
                  <th className="py-2.5 font-semibold">Status</th>
                  <th className="py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 font-semibold text-slate-700">#{t.id}</td>
                    <td className="py-3 text-slate-500">{t.vendorName}</td>
                    <td className="py-3 text-slate-500 capitalize">{t.type}</td>
                    <td className="py-3 font-bold text-slate-700">₹{t.amount}</td>
                    <td className="py-3 text-slate-500">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="py-3"><StatusBadge status={t.status} /></td>
                    <td className="py-3 text-right">
                      {t.status === "PENDING" && (
                        <button
                          onClick={() => handleApprove(t.id)}
                          disabled={approvePayout.isPending}
                          className="text-[#f97316] font-bold hover:underline disabled:opacity-60"
                        >
                          Approve
                        </button>
                      )}
                    </td>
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
