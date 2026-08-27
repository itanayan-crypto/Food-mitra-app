import React from "react";
import { badgeClassFor } from "../data/vendorFeatureData";
const colorMap = {
  emerald: "bg-emerald-50 text-emerald-500",
  blue: "bg-blue-50 text-blue-500",
  amber: "bg-amber-50 text-amber-500",
  red: "bg-red-50 text-red-500",
  purple: "bg-purple-50 text-purple-500",
  orange: "bg-orange-50 text-orange-500"
};
export default function VendorFeatureTable({
  title,
  subtitle,
  icon: HeaderIcon,
  stats,
  columns,
  rows,
  statusKey,
  emptyLabel = "No records found yet."
}) {
  return <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex items-center gap-3">
          {HeaderIcon && <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </div>}
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h1>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
      </div>

      {stats && stats.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(s => {
        const Icon = s.icon;
        return <div key={s.label} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">{s.label}</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{s.value}</h3>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[s.color] || colorMap.emerald}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>;
      })}
        </div>}

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold bg-slate-50/60">
                {columns.map(col => <th key={col.key} className={`py-3 px-4 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`}>
                    {col.label}
                  </th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.length === 0 ? <tr>
                  <td colSpan={columns.length} className="py-10 text-center text-slate-400 text-xs">
                    {emptyLabel}
                  </td>
                </tr> : rows.map((row, idx) => <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    {columns.map(col => <td key={col.key} className={`py-3.5 px-4 text-slate-600 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`}>
                        {statusKey === col.key ? <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeClassFor(row[col.key])}`}>
                            {row[col.key]}
                          </span> : <span className={col.key === columns[0].key ? "font-bold text-slate-700" : ""}>{row[col.key]}</span>}
                      </td>)}
                  </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
}