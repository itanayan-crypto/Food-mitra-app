import React, { useState } from "react";
import { Search } from "lucide-react";
import { useAdminVendors } from "../../api/hooks";
import { Card, LoadingState, ErrorState } from "../../components/Common";
import VendorTable from "../../components/VendorTable";

const TABS = ["ALL", "PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

export default function VendorsPage() {
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const { data, isLoading, isError } = useAdminVendors({
    status: tab === "ALL" ? undefined : tab,
    search: search || undefined,
  });

  const vendors = data?.items || data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Vendors</h1>
        <p className="text-slate-400">Every restaurant/vendor registered on FoodMitra</p>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-4">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
                  tab === t ? "bg-white text-[#f97316] shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <div className="flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-xl w-full sm:w-64 text-slate-500">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business name..."
              className="bg-transparent border-0 outline-none w-full placeholder-slate-400 text-slate-700"
            />
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading vendors..." /> : isError ? <ErrorState /> : <VendorTable vendors={vendors} />}
      </Card>
    </div>
  );
}
