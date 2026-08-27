import React from "react";
import { Bell } from "lucide-react";
import { vendorNotifications } from "../data/vendorFeatureData";
export default function NotificationsPage() {
  const unreadCount = vendorNotifications.filter(n => n.unread).length;
  return <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Notifications</h1>
            <p className="text-xs text-slate-400">Updates about your orders, reviews, and account.</p>
          </div>
        </div>
        {unreadCount > 0 && <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1.5 rounded-full text-xs font-bold">
            {unreadCount} unread
          </span>}
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm divide-y divide-slate-50">
        {vendorNotifications.map((n, idx) => <div key={idx} className={`flex items-start gap-4 p-4 sm:p-5 ${n.unread ? "bg-emerald-50/20" : ""}`}>
            <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-base shrink-0">
              {n.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-800">{n.title}</p>
                <span className="text-[10px] text-slate-400 font-semibold shrink-0">{n.time}</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
            </div>
            {n.unread && <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0" />}
          </div>)}
      </div>
    </div>;
}