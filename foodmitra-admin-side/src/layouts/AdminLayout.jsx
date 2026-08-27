import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  Store,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  ShoppingBag,
  BarChart3,
  Receipt,
  LifeBuoy,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  Flag,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useAdminLogout, useAdminVendors, useAdminNotifications, useMarkAdminNotificationsRead } from "../api/hooks";
import useAdminRealtime from "../hooks/useAdminRealtime";
import logo from "../assets/food_mytra_exact.svg";

const menuItems = [
  { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/vendors", label: "Vendors", icon: Store },
  { path: "/admin/verification-requests", label: "Verification Requests", icon: ShieldCheck, badgeKey: "PENDING" },
  { path: "/admin/users", label: "Users", icon: Users },
  { path: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { path: "/admin/menu-moderation", label: "Menu Moderation", icon: Flag },
  { path: "/admin/reports", label: "Reports", icon: BarChart3 },
  { path: "/admin/transactions", label: "Transactions", icon: Receipt },
  { path: "/admin/support", label: "Support", icon: LifeBuoy },
];

const bottomMenuItems = [{ path: "/admin/settings", label: "Settings", icon: Settings }];

function navLinkClasses(isActive) {
  return `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold transition-all group cursor-pointer ${
    isActive ? "bg-white text-[#f97316] shadow-sm font-bold" : "text-white/85 hover:text-white hover:bg-orange-700/30"
  }`;
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const logoutMutation = useAdminLogout();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Phase 3 (#14): live-subscribes to the admin SSE stream so new vendor
  // signups / support tickets / etc. show up here without a manual reload.
  useAdminRealtime();

  const { data: notifications } = useAdminNotifications();
  const markAllReadMutation = useMarkAdminNotificationsRead();
  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  // Pending-verification count for the sidebar badge; safe to fail silently
  // if the endpoint isn't wired up on the backend yet.
  const { data: pendingVendors } = useAdminVendors({ status: "PENDING" });
  const counts = { PENDING: pendingVendors?.total ?? pendingVendors?.items?.length ?? 0 };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // even if the API call fails, clear local session
    }
    logout();
    toast.success("Signed out of admin panel");
    navigate("/login", { replace: true });
  };

  const initials = (admin?.name || "Admin")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const renderLinks = (onClick) => (
    <>
      {menuItems.map((item) => {
        const Icon = item.icon;
        const badgeCount = item.badgeKey ? counts[item.badgeKey] : undefined;
        return (
          <NavLink key={item.path} to={item.path} onClick={onClick} className={({ isActive }) => navLinkClasses(isActive)}>
            {({ isActive }) => (
              <>
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-[#f97316]" : "text-white/80 group-hover:text-white"}`} />
                  <span>{item.label}</span>
                </div>
                {!!badgeCount && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-orange-100 text-[#f97316]" : "bg-white/20 text-white"}`}>
                    {badgeCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </>
  );

  return (
    <div id="admin-dashboard-layout" className="h-screen overflow-hidden bg-slate-50 text-slate-800 flex font-sans antialiased text-xs">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#f97316] shrink-0 text-white shadow-md">
        <div className="h-16 px-6 border-b border-white/10 flex items-center space-x-3">
          <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center overflow-hidden shadow-inner">
            <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-bold text-white tracking-wider text-sm">FoodMitra</span>
            <span className="block text-[9px] text-white/70 font-mono font-bold tracking-widest uppercase">Admin</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6 flex flex-col justify-between">
          <div className="space-y-1">{renderLinks()}</div>

          <div className="space-y-1 border-t border-white/10 pt-4 mt-4">
            {bottomMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.path} to={item.path} className={({ isActive }) => navLinkClasses(isActive)}>
                  {({ isActive }) => (
                    <div className="flex items-center space-x-3">
                      <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-[#f97316]" : "text-white/80 group-hover:text-white"}`} />
                      <span>{item.label}</span>
                    </div>
                  )}
                </NavLink>
              );
            })}
            <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-semibold text-white/85 hover:text-white hover:bg-red-700/30 transition-all cursor-pointer">
              <LogOut className="w-4 h-4 text-white/80" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden">
            <motion.div initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: "tween", duration: 0.2 }} className="w-64 bg-[#f97316] h-full shadow-2xl p-4 flex flex-col justify-between text-white text-xs">
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <img src={logo} alt="FoodMitra logo" className="w-15 h-15 object-contain" />
                    <span className="font-bold text-white text-sm">FoodMitra Admin</span>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="text-white hover:text-white/80">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-1 flex flex-col">{renderLinks(() => setSidebarOpen(false))}</div>
              </div>
              <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 p-3 bg-red-700/30 border border-red-500/10 text-white hover:bg-red-700/50 rounded-xl font-bold transition-all">
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0 shadow-sm">
          <div className="flex items-center space-x-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-500 hover:text-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <img src={logo} alt="FoodMitra logo" className="w-15 h-15 object-contain" />
              <span className="font-bold text-slate-800 text-sm">FoodMitra Admin</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-xl w-64 text-slate-500 border border-transparent">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input type="text" placeholder="Search vendors, users, orders..." className="bg-transparent border-0 outline-none w-full text-xs placeholder-slate-400 text-slate-700" readOnly />
            </div>

            <div className="relative">
              <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition-all relative border border-slate-100 cursor-pointer shadow-sm">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden text-xs text-slate-700">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-bold text-slate-800">Live Updates Panel</span>
                    <button onClick={() => markAllReadMutation.mutate()} className="text-[10px] text-[#f97316] hover:underline font-bold">
                      Clear All
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {notifications && notifications.length > 0 ? (
                      notifications.map((n, idx) => (
                        <div key={idx} className={`p-3 space-y-1 hover:bg-slate-50 transition-colors ${!n.isRead ? "bg-emerald-50/20 border-l-2 border-emerald-500" : ""}`}>
                          <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">{n.title}</span>
                          <p className="text-slate-600 text-[11px] leading-relaxed">{n.message}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{new Date(n.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))
                    ) : (
                      <p className="p-6 text-center text-slate-400 text-[11px]">No alerts logged.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div title={admin?.name || "Admin"} className="w-8 h-8 bg-[#f97316] rounded-lg flex items-center justify-center font-bold text-white text-[11px] shadow-sm">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
