import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronRight } from "lucide-react";
import { useAdminUsers } from "../../api/hooks";
import { Card, LoadingState, ErrorState, EmptyState, StatusBadge } from "../../components/Common";

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { data, isLoading, isError } = useAdminUsers({ search: search || undefined });
  const users = data?.items || data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Users</h1>
        <p className="text-slate-400">Everyone who has signed up on the FoodMitra customer app</p>
      </div>

      <Card>
        <div className="flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-xl w-full sm:w-72 text-slate-500 mb-4">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or phone..."
            className="bg-transparent border-0 outline-none w-full placeholder-slate-400 text-slate-700"
          />
        </div>

        {isLoading ? (
          <LoadingState label="Loading users..." />
        ) : isError ? (
          <ErrorState />
        ) : users.length === 0 ? (
          <EmptyState label="No users found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="py-2.5 font-semibold">Name</th>
                  <th className="py-2.5 font-semibold">Email</th>
                  <th className="py-2.5 font-semibold">Phone</th>
                  <th className="py-2.5 font-semibold">City</th>
                  <th className="py-2.5 font-semibold">Orders</th>
                  <th className="py-2.5 font-semibold">Status</th>
                  <th className="py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => navigate(`/admin/users/${u.id}`)}
                    className="border-b border-slate-50 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 font-semibold text-slate-700">{u.name}</td>
                    <td className="py-3 text-slate-500">{u.email}</td>
                    <td className="py-3 text-slate-500">{u.phone || "—"}</td>
                    <td className="py-3 text-slate-500">{u.city || "—"}</td>
                    <td className="py-3 text-slate-500">{u.totalOrders ?? "—"}</td>
                    <td className="py-3"><StatusBadge status={u.blocked ? "BLOCKED" : "ACTIVE"} /></td>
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
