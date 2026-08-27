import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { StatusBadge, EmptyState } from "./Common";

export default function VendorTable({ vendors = [] }) {
  const navigate = useNavigate();

  if (vendors.length === 0) return <EmptyState label="No vendors found." />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-slate-400 border-b border-slate-100">
            <th className="py-2.5 font-semibold">Business</th>
            <th className="py-2.5 font-semibold">Owner</th>
            <th className="py-2.5 font-semibold">City</th>
            <th className="py-2.5 font-semibold">Submitted</th>
            <th className="py-2.5 font-semibold">Status</th>
            <th className="py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((v) => (
            <tr
              key={v.id}
              onClick={() => navigate(`/admin/vendors/${v.id}`)}
              className="border-b border-slate-50 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
            >
              <td className="py-3 font-semibold text-slate-700">{v.businessName}</td>
              <td className="py-3 text-slate-500">{v.fullName || v.name}</td>
              <td className="py-3 text-slate-500">{v.city}</td>
              <td className="py-3 text-slate-500">
                {v.submittedAt ? new Date(v.submittedAt).toLocaleDateString() : "—"}
              </td>
              <td className="py-3">
                <StatusBadge status={v.status} />
              </td>
              <td className="py-3 text-right">
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
