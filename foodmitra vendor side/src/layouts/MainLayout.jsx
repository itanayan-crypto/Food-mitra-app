import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { LayoutDashboard, ShoppingBag, Package, Tag, Ticket, Star, BarChart3, CreditCard, Settings, User, LogOut, Bell, Menu, X, AlertTriangle, Trash, Search, Sparkles, Users, HeartPulse, ChefHat, Repeat, MapPin, Utensils } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useLogout, useNotifications, useMarkAllNotificationsRead, useDeleteNotification } from "../api/hooks";
import useVendorRealtime from "../hooks/useVendorRealtime";
import logo from "../assets/food_mytra_exact.svg";

// Mirrors the admin dashboard sidebar groups (Core / Features / Store / Settings)
// so the vendor panel exposes the same set of sections as the admin dashboard.
const coreMenuItems = [{
  path: "/dashboard",
  label: "Dashboard",
  icon: LayoutDashboard
}, {
  path: "/orders",
  label: "Orders",
  icon: ShoppingBag
}, {
  path: "/notifications",
  label: "Notifications",
  icon: Bell
}];
const featureMenuItems = [{
  path: "/ai-recommendations",
  label: "AI Recommendations",
  icon: Sparkles
}, {
  path: "/group-orders",
  label: "Group Orders",
  icon: Users
}, {
  path: "/tiffin",
  label: "Tiffin & Homemade",
  icon: Utensils
}, {
  path: "/health-filter",
  label: "Health Filter",
  icon: HeartPulse
}, {
  path: "/catering",
  label: "Catering",
  icon: ChefHat
}, {
  path: "/subscriptions",
  label: "Subscriptions",
  icon: Repeat
}, {
  path: "/hyperlocal",
  label: "Hyperlocal",
  icon: MapPin
}];
const storeMenuItems = [{
  path: "/products",
  label: "Products",
  icon: Package
}, {
  path: "/categories",
  label: "Categories",
  icon: Tag
}, {
  path: "/coupons",
  label: "Offers & Coupons",
  icon: Ticket
}, {
  path: "/reviews",
  label: "Reviews",
  icon: Star
}, {
  path: "/reports",
  label: "Reports",
  icon: BarChart3
}, {
  path: "/payments",
  label: "Payouts",
  icon: CreditCard
}];

// Kept for the mobile drawer / "all items" use cases.
const menuItems = [...coreMenuItems, ...featureMenuItems, ...storeMenuItems];
const bottomMenuItems = [{
  path: "/store-settings",
  label: "Store Settings",
  icon: Settings
}, {
  path: "/profile-settings",
  label: "Profile Settings",
  icon: User
}];
const navGroups = [{
  label: "Core",
  items: coreMenuItems
}, {
  label: "Features",
  items: featureMenuItems
}, {
  label: "Store",
  items: storeMenuItems
}];
function navLinkClasses(isActive) {
  return `w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold transition-all group cursor-pointer ${isActive ? "bg-white text-[#10b981] shadow-sm font-bold" : "text-white/85 hover:text-white hover:bg-emerald-700/30"}`;
}
export default function MainLayout() {
  const navigate = useNavigate();
  const {
    vendor,
    logout: authLogout
  } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const logoutMutation = useLogout();
  const {
    data: notifications
  } = useNotifications();
  const markAllReadMutation = useMarkAllNotificationsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  // Phase 3 (#14): live-subscribes to this vendor's SSE stream so new
  // orders/notifications refresh the sidebar bell + Orders/Dashboard
  // queries without a manual page reload. Mounted here (not per-page) so
  // it's active across the whole authenticated vendor panel.
  useVendorRealtime();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        authLogout();
        toast.success("Signed out successfully");
        navigate("/", {
          replace: true
        });
      },
      onError: () => {
        // Even if the API call fails, clear local session so the user isn't stuck.
        authLogout();
        navigate("/", {
          replace: true
        });
      }
    });
  };
  if (!vendor?.restaurantId) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs text-center space-y-2 max-w-sm">
          <AlertTriangle className="w-6 h-6 mx-auto text-amber-600" />
          <p className="font-bold">No Workspace Provisioned</p>
          <p>Please contact merchant support or configure your restaurant workspace settings.</p>
        </div>
      </div>;
  }
  return <div id="vendor-dashboard-layout" className="h-screen overflow-hidden bg-slate-50 text-slate-800 flex font-sans antialiased selection:bg-emerald-600 selection:text-white">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 h-full shrink-0 bg-[#10b981] text-xs text-white shadow-md overflow-hidden">
        <div className="h-16 px-6 border-b border-white/10 flex items-center space-x-3">
          <div className="w-13 h-13 rounded-lg bg-white flex items-center justify-center overflow-hidden shadow-inner">
            <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-bold text-white tracking-wider text-sm">FOOD MITRA</span>
            <span className="block text-[9px] text-white/70 font-mono font-bold tracking-widest uppercase">
              VENDOR PANEL
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-6 flex flex-col [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="space-y-5">
            {navGroups.map(group => <div key={group.label} className="space-y-1">
                <div className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-white/50">
                  {group.label}
                </div>
                {group.items.map(item => {
              const Icon = item.icon;
              return <NavLink key={item.path} to={item.path} className={({
                isActive
              }) => navLinkClasses(isActive)}>
                      {({
                  isActive
                }) => <div className="flex items-center space-x-3">
                          <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-[#10b981]" : "text-white/80 group-hover:text-white"}`} />
                          <span>{item.label}</span>
                        </div>}
                    </NavLink>;
            })}
              </div>)}
          </div>

          <div className="space-y-1 border-t border-white/10 pt-4 mt-5">
            <div className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-white/50">Settings</div>
            {bottomMenuItems.map(item => {
            const Icon = item.icon;
            return <NavLink key={item.path} to={item.path} className={({
              isActive
            }) => navLinkClasses(isActive)}>
                  {({
                isActive
              }) => <div className="flex items-center space-x-3">
                      <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-[#10b981]" : "text-white/80 group-hover:text-white"}`} />
                      <span>{item.label}</span>
                    </div>}
                </NavLink>;
          })}

            <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl font-semibold text-white/85 hover:text-white hover:bg-red-700/30 transition-all cursor-pointer">
              <LogOut className="w-4 h-4 text-white/80" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation overlay */}
      <AnimatePresence>
        {sidebarOpen && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden">
            <motion.div initial={{
          x: -260
        }} animate={{
          x: 0
        }} exit={{
          x: -260
        }} transition={{
          type: "tween",
          duration: 0.2
        }} className="w-64 bg-[#10b981] h-full shadow-2xl p-4 flex flex-col justify-between text-white text-xs">
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <img src={logo} alt="FoodMitra logo" className="w-15 h-15 object-contain" />
                    <span className="font-bold text-white text-sm">FOOD MITRA</span>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="text-white hover:text-white/80">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1 flex flex-col">
                  {[...menuItems, ...bottomMenuItems].map(item => <NavLink key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className={({
                isActive
              }) => `flex items-center space-x-3 p-3 rounded-xl text-left ${isActive ? "bg-white text-[#10b981] font-bold shadow-sm" : "text-white/85 hover:bg-emerald-700/30"}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>)}
                </div>
              </div>

              <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 p-3 bg-red-700/30 border border-red-500/10 text-white hover:bg-red-700/50 rounded-xl font-bold transition-all">
                <LogOut className="w-4 h-4" />
                <span>Logout Partner</span>
              </button>
            </motion.div>
          </motion.div>}
      </AnimatePresence>

      {/* Main Panel Side */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0 text-xs shadow-sm">
          <div className="flex items-center space-x-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-500 hover:text-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-semibold leading-none">Welcome back,</span>
              <span className="text-sm font-bold text-slate-800 leading-tight">{vendor.name || "Vendor"}</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-xl w-64 text-slate-500 border border-transparent hover:border-slate-200 transition-all">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input type="text" placeholder="Search..." className="bg-transparent border-0 outline-none w-full text-xs placeholder-slate-400 text-slate-700" readOnly />
            </div>

            <div className="relative">
              <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition-all relative border border-slate-100 cursor-pointer shadow-sm">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>}
              </button>

              {notificationsOpen && <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden text-xs text-slate-700">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-bold text-slate-800">Live Updates Panel</span>
                    <button onClick={() => markAllReadMutation.mutate()} className="text-[10px] text-emerald-600 hover:underline font-bold">
                      Clear All
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {notifications && notifications.length > 0 ? notifications.map((n, idx) => <div key={idx} className={`p-3 space-y-1 hover:bg-slate-50 transition-colors ${!n.isRead ? "bg-emerald-50/20 border-l-2 border-emerald-500" : ""}`}>
                          <div className="flex justify-between items-start gap-2 text-[10px]">
                            <span className="font-bold text-slate-800 uppercase tracking-wider">{n.title}</span>
                            <button onClick={() => deleteNotificationMutation.mutate(n.id)} className="text-slate-400 hover:text-red-500">
                              <Trash className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-slate-600 text-[11px] leading-relaxed">{n.message}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{new Date(n.createdAt).toLocaleDateString()}</p>
                        </div>) : <p className="p-6 text-center text-slate-400 text-[11px]">No alerts logged.</p>}
                  </div>
                </div>}
            </div>

            <NavLink to="/profile-settings" className="flex items-center space-x-2 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-100 rounded-xl cursor-pointer transition-all shadow-sm group" title="View account profile">
              <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white text-[11px] shadow-sm transition-transform group-hover:scale-105">
                {vendor.businessName ? vendor.businessName.slice(0, 2).toUpperCase() : "FM"}
              </div>
              <span className="hidden sm:inline text-xs font-bold text-slate-700">
                {vendor.businessName || "Food Mitra Restaurant"}
              </span>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>;
}