import React, { useState } from "react";
import toast from "react-hot-toast";
import { useAdminSupportTickets, useResolveSupportTicket } from "../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from "../components/Common";

export default function SupportPage() {
  const { data, isLoading, isError } = useAdminSupportTickets();
  const resolveTicket = useResolveSupportTicket();
  const [replies, setReplies] = useState({});
  const tickets = data?.items || data || [];

  const handleResolve = async (id) => {
    try {
      await resolveTicket.mutateAsync({ id, response: replies[id] || "" });
      toast.success("Ticket resolved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Support</h1>
        <p className="text-slate-400">Merchant and customer support tickets</p>
      </div>

      {isLoading ? (
        <LoadingState label="Loading tickets..." />
      ) : isError ? (
        <ErrorState message="Check the /admin/support/tickets endpoint." />
      ) : tickets.length === 0 ? (
        <Card><EmptyState label="No open support tickets." /></Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <Card key={t.id}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-bold text-slate-800">{t.subject}</p>
                  <p className="text-slate-400">{t.raisedBy} · {t.createdAt ? new Date(t.createdAt).toLocaleString() : "—"}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-slate-600 mb-3">{t.message}</p>
              {t.status !== "RESOLVED" && (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={replies[t.id] || ""}
                    onChange={(e) => setReplies((r) => ({ ...r, [t.id]: e.target.value }))}
                    placeholder="Write a response..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
                  />
                  <button
                    onClick={() => handleResolve(t.id)}
                    disabled={resolveTicket.isPending}
                    className="bg-[#f97316] hover:bg-[#ea580c] text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-60"
                  >
                    Resolve
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
