import React, { useState } from 'react';
import { 
  X, User, LogIn, LogOut, Settings, ClipboardList, Sparkles, 
  Flame, HelpCircle, ShieldAlert, BadgeCheck, Users, Calendar, 
  MapPin, HeartPulse, ChefHat, Truck, ShoppingBag, Landmark,
  History, RotateCcw, ChevronDown, ChevronUp, Edit3, UserCheck, UtensilsCrossed, Lock
} from 'lucide-react';
import logo from '../assets/food_mytra_exact.svg';
import { CartItem, Order, UserProfile } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onTabChange: (tab: string) => void;
  onOpenCart: () => void;
  theme: 'light' | 'dark' | 'warm';
  onScrollToSection: (id: string) => void;
  rewardPoints: number;
  orders: Order[];
  onReorder: (items: CartItem[]) => void;
  onOpenEditProfile: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  user,
  onOpenLogin,
  onLogout,
  onTabChange,
  onOpenCart,
  theme,
  onScrollToSection,
  rewardPoints,
  orders,
  onReorder,
  onOpenEditProfile,
}: SidebarProps) {
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(true);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const deliveredOrders = orders.filter((o) => o.status === 'delivered');

  // Services list for display
  const services = [
    { 
      name: 'AI Mood Recommendation', 
      desc: 'Smart food recommendations based on feeling', 
      icon: <Sparkles className="w-5 h-5 text-orange-500" />,
      action: () => onTabChange('mood-recommendation')
    },
    { 
      name: 'Group Ordering Platform', 
      desc: 'Coordinate collective meals and split bill', 
      icon: <Users className="w-5 h-5 text-indigo-500" />,
      action: () => onTabChange('group-ordering')
    },
    { 
      name: 'Homemade & Tiffin Support', 
      desc: 'Authentic local home kitchens & tiffins', 
      icon: <ChefHat className="w-5 h-5 text-emerald-500" />,
      action: () => onTabChange('homemade-tiffin')
    },
    { 
      name: 'Smart Health Food Filter', 
      desc: 'Calorie, vegan, organic nutrient matching', 
      icon: <HeartPulse className="w-5 h-5 text-teal-500" />,
      action: () => onTabChange('smart-health-filter')
    },
    { 
      name: 'Catering Services', 
      desc: 'Gourmet group arrangements for parties', 
      icon: <Landmark className="w-5 h-5 text-rose-500" />,
      action: () => onTabChange('catering-services')
    },
    { 
      name: 'Smart Subscriptions', 
      desc: 'Flexible weekly and monthly food calendars', 
      icon: <Calendar className="w-5 h-5 text-amber-500" />,
      action: () => onTabChange('smart-subscription')
    },
    { 
      name: 'Hyperlocal Rapid Delivery', 
      desc: 'Flash courier mapped fresh from Nagpur', 
      icon: <Truck className="w-5 h-5 text-blue-500" />,
      action: () => onTabChange('hyperlocal-delivery')
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex">
      {/* Black backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Slide-out Panel */}
      <div 
        className={`relative flex flex-col w-80 max-w-sm h-full shadow-2xl transition-transform duration-300 transform translate-x-0 ${
          isDark 
            ? 'bg-slate-900 text-white border-r border-slate-800' 
            : isWarm 
              ? 'bg-[#fffdf9] text-[#451a03] border-r border-amber-100' 
              : 'bg-white text-slate-800 border-r border-slate-100'
        }`}
      >
        {/* Header containing brand logo & close button */}
        <div className={`p-5 flex items-center justify-between border-b ${
          isDark ? 'border-slate-800' : isWarm ? 'border-amber-100' : 'border-slate-100'
        }`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-md shadow-orange-200 dark:shadow-none overflow-hidden">
              <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className={`text-lg font-black tracking-tight flex items-center ${
                isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
              }`}>
                Food<span className="text-orange-500">Mitra</span>
              </span>
              <p className={`text-[8px] font-mono tracking-widest leading-none ${
                isDark ? 'text-slate-400' : 'text-slate-500/75'
              }`}>SIDE PANEL ENGINE</p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-full border transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
              isDark 
                ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300' 
                : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-500'
            }`}
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Scrollable Contents */}
        <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-6">
          
          {/* USER PROFILE SECTION */}
          <div className={`p-4 rounded-2xl border flex flex-col gap-3 ${
            isDark 
              ? 'bg-slate-800/40 border-slate-800' 
              : isWarm 
                ? 'bg-amber-50/40 border-amber-200/50' 
                : 'bg-slate-50 border-slate-100'
          }`}>
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-orange-500 text-white font-extrabold flex items-center justify-center border border-orange-600/20 shadow-xs shrink-0">
                      {user.name[0].toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-mono font-black tracking-wider text-orange-500 uppercase">ACTIVE PROFILE</span>
                      <h4 className="text-sm font-black truncate">{user.name}</h4>
                      <p className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{user.email}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenEditProfile();
                      onClose();
                    }}
                    title="Edit Profile"
                    className="p-2 rounded-xl bg-orange-500/10 hover:bg-orange-500 text-orange-600 dark:text-orange-400 hover:text-white transition-all cursor-pointer shrink-0 border border-orange-500/20 flex items-center justify-center"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Reward Points Badge Row */}
                <div 
                  onClick={() => {
                    onTabChange('rewards-points');
                    onClose();
                  }}
                  className={`mt-1.5 p-2.5 rounded-xl border flex items-center justify-between cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all ${
                    isDark 
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/15' 
                      : 'bg-amber-50 border-amber-100 text-amber-950 hover:bg-amber-100/55'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">🌟</span>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-mono font-black uppercase tracking-wider opacity-70 leading-none">Reward Balance</span>
                      <span className="text-xs font-black">{rewardPoints} Mitra Coins</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded-md uppercase">REDEEM</span>
                </div>

                {/* Account Management Badges & Options */}
                <div className={`mt-2 pt-2.5 border-t flex flex-col gap-1.5 text-xs font-semibold ${
                  isDark ? 'border-slate-800 text-slate-300' : isWarm ? 'border-amber-200/40 text-amber-900/80' : 'border-slate-150 text-slate-600'
                }`}>
                  <div className="flex items-center justify-between">
                    <span>Loyalty Status:</span>
                    <span className="text-orange-500 font-extrabold flex items-center gap-1 text-[10px] tracking-wide uppercase">
                      <BadgeCheck className="w-3.5 h-3.5 fill-orange-500/10" /> Mitra Premium
                    </span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center justify-between">
                      <span>Phone verified:</span>
                      <span className="font-mono">{user.phone}</span>
                    </div>
                  )}
                </div>

                <button 
                  type="button"
                  onClick={onLogout}
                  className="w-full mt-2.5 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl text-xs font-bold border border-rose-500/20 hover:border-rose-600 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out of Account</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 text-center py-2">
                <div className="w-11 h-11 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                  <User className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h4 className="text-sm font-black">Anonymous Foodie</h4>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Sign in to sync your active baskets & track deliveries</p>
                </div>

                {/* Reward Points Badge Row for guest */}
                <div 
                  onClick={() => {
                    onTabChange('rewards-points');
                    onClose();
                  }}
                  className={`mt-1.5 p-2.5 rounded-xl border flex items-center justify-between cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all ${
                    isDark 
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/15' 
                      : 'bg-amber-50 border-amber-100 text-amber-950 hover:bg-amber-100/55'
                  }`}
                >
                  <div className="flex items-center gap-2 text-left">
                    <span className="text-sm">🌟</span>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-mono font-black uppercase tracking-wider opacity-70 leading-none">Reward Balance</span>
                      <span className="text-xs font-black">{rewardPoints} Mitra Coins</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded-md uppercase">VIEW</span>
                </div>

                <button type="button"
                  onClick={() => {
                    onClose();
                    onOpenLogin();
                  }}
                  className="w-full mt-1.5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
              </div>
            )}
          </div>

          {/* MY ACCOUNT SECTION DROPDOWN */}
          <div className="flex flex-col gap-2">
            <button type="button"
              onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                isDark 
                  ? 'bg-slate-800/60 border-slate-700/80 text-orange-400 hover:bg-slate-800' 
                  : isWarm 
                    ? 'bg-amber-100/60 border-amber-200 text-amber-950 hover:bg-amber-100' 
                    : 'bg-orange-50/80 border-orange-100 text-orange-950 hover:bg-orange-100/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-orange-500" />
                <span>My Account</span>
              </div>
              {isAccountDropdownOpen ? (
                <ChevronUp className="w-4 h-4 text-orange-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {isAccountDropdownOpen && (
              <div className="flex flex-col gap-1.5 pl-1 pr-0.5 animate-fadeIn">
                {/* Edit Profile Dropdown Item */}
                <button type="button"
                  onClick={() => {
                    onOpenEditProfile();
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-white' 
                      : isWarm 
                        ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] text-[#451a03]' 
                        : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800 shadow-3xs'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                    <Edit3 className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-extrabold flex items-center gap-1.5">
                      Edit Profile
                      <span className="text-[8px] font-mono px-1.5 py-0.2 bg-orange-500/10 text-orange-600 rounded-md font-bold uppercase">Personal Info</span>
                    </span>
                    <span className={`text-[10px] font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Update name, email, phone & preferences
                    </span>
                  </div>
                </button>

                {/* Saved Delivery Addresses */}
                <button type="button"
                  onClick={() => {
                    onOpenEditProfile();
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-white' 
                      : isWarm 
                        ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] text-[#451a03]' 
                        : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800 shadow-3xs'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-extrabold">Delivery Locations</span>
                    <span className={`text-[10px] font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {user?.address ? user.address : 'Manage street address & city'}
                    </span>
                  </div>
                </button>

                {/* Dietary & Food Preferences */}
                <button type="button"
                  onClick={() => {
                    onOpenEditProfile();
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-white' 
                      : isWarm 
                        ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] text-[#451a03]' 
                        : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800 shadow-3xs'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-extrabold">Food & Dietary Preferences</span>
                    <span className={`text-[10px] font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {user?.dietaryPreference ? `Preference: ${user.dietaryPreference}` : 'Set Veg, Vegan, Jain or Non-Veg'}
                    </span>
                  </div>
                </button>

                {/* Account Security & Login */}
                <button
                  type="button"
                  onClick={() => {
                    if (user) {
                      onLogout();
                    } else {
                      onOpenLogin();
                      onClose();
                    }
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-white' 
                      : isWarm 
                        ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] text-[#451a03]' 
                        : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800 shadow-3xs'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-extrabold">{user ? 'Account Log Out' : 'Sign In / Register'}</span>
                    <span className={`text-[10px] font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {user ? `Logged in as ${user.email}` : 'Access saved addresses & orders'}
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* ORDER HISTORY SECTION */}
          <div className="flex flex-col gap-3">
            <span className={`text-[10px] font-mono font-black tracking-widest uppercase flex items-center gap-1.5 ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}>
              <History className="w-3.5 h-3.5 text-orange-500" />
              <span>Order History</span>
            </span>

            <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
              {deliveredOrders.length === 0 ? (
                <div className={`p-4 rounded-xl border text-center ${
                  isDark 
                    ? 'bg-slate-800/20 border-slate-800/80' 
                    : isWarm 
                      ? 'bg-amber-50/20 border-amber-200/30' 
                      : 'bg-slate-50 border-slate-100'
                }`}>
                  <p className={`text-[11px] font-semibold leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    No past delivered orders yet. Once your orders are complete, you can quickly reorder with one click!
                  </p>
                </div>
              ) : (
                deliveredOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`p-3 rounded-xl border flex flex-col gap-2 transition-all ${
                      isDark 
                        ? 'bg-slate-900 border-slate-800' 
                        : isWarm 
                          ? 'bg-[#fdfbf3] border-amber-200/40' 
                          : 'bg-white border-slate-100 shadow-3xs'
                    }`}
                  >
                    {/* Header: Restaurant name & date */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className={`text-[11px] font-black truncate block ${isDark ? 'text-white' : 'text-slate-800'}`}>
                          {order.restaurantName}
                        </span>
                        <span className="text-[9px] font-mono font-bold text-slate-400 leading-none mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-black text-slate-400 shrink-0">
                        ₹{order.totalAmount}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="flex flex-col gap-0.5 pt-1.5 border-t border-dashed border-slate-100 dark:border-slate-800/60">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-tight">
                          <span className="truncate max-w-[170px]">{item.menuItem.name}</span>
                          <span className="font-mono text-slate-400 shrink-0">x{item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Reorder Button */}
                    <button type="button"
                      onClick={() => onReorder(order.items)}
                      className="w-full mt-1.5 py-1.5 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-orange-500/10"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reorder Items</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* LOYALTY & REWARDS SECTION */}
          <div className="flex flex-col gap-3">
            <span className={`text-[10px] font-mono font-black tracking-widest uppercase ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}>Loyalty & Rewards</span>

            <div className="flex flex-col gap-2">
              <button type="button"
                onClick={() => {
                  onTabChange('rewards-points');
                  onClose();
                }}
                className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                  isDark 
                    ? 'bg-slate-900 border-slate-850 hover:bg-slate-800/50 hover:border-slate-800' 
                    : isWarm 
                      ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] hover:border-amber-200/80' 
                      : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-150'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-amber-500/5 mt-0.5">
                  <span className="text-amber-500 text-xs">🎁</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-extrabold leading-snug">Rewards System</span>
                  <span className={`text-[10px] leading-tight font-medium truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}>Claim food vouchers with your points</span>
                </div>
              </button>

              <button type="button"
                onClick={() => {
                  onTabChange('coupons-offers');
                  onClose();
                }}
                className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                  isDark 
                    ? 'bg-slate-900 border-slate-850 hover:bg-slate-800/50 hover:border-slate-800' 
                    : isWarm 
                      ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] hover:border-amber-200/80' 
                      : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-150'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-orange-500/5 mt-0.5">
                  <span className="text-orange-500 text-xs">🏷️</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-extrabold leading-snug">Coupons & Offers</span>
                  <span className={`text-[10px] leading-tight font-medium truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}>Active discounts, promo codes, deals</span>
                </div>
              </button>

              <button type="button"
                onClick={() => {
                  onTabChange('refer-earn');
                  onClose();
                }}
                className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                  isDark 
                    ? 'bg-slate-900 border-slate-850 hover:bg-slate-800/50 hover:border-slate-800' 
                    : isWarm 
                      ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] hover:border-amber-200/80' 
                      : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-150'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-blue-500/5 mt-0.5">
                  <span className="text-blue-500 text-xs">👥</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-extrabold leading-snug">Refer & Earn</span>
                  <span className={`text-[10px] leading-tight font-medium truncate ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}>Get 500 free coins per successful invite</span>
                </div>
              </button>
            </div>
          </div>

          {/* MAIN SERVICES SECTION */}
          <div className="flex flex-col gap-3">
            <span className={`text-[10px] font-mono font-black tracking-widest uppercase ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}>Mitra Smart Services</span>

            <div className="flex flex-col gap-2">
              {services.map((serv, index) => (
                <button
                  key={index}                  type="button"                  onClick={() => {
                    serv.action();
                    onClose();
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all hover:-translate-y-[1px] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-900 border-slate-850 hover:bg-slate-800/50 hover:border-slate-800' 
                      : isWarm 
                        ? 'bg-[#fdfbf3] border-amber-200/40 hover:bg-[#faf6e3] hover:border-amber-200/80' 
                        : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-150'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-orange-500/5 mt-0.5">
                    {serv.icon}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-extrabold leading-snug">{serv.name}</span>
                    <span className={`text-[10px] leading-tight font-medium truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>{serv.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* EXTRA ACTIONS & NAVIGATION */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800">
            {/* Quick Tab Change: Orders */}
            <button type="button"
              onClick={() => {
                onTabChange('orders');
                onClose();
              }}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-colors cursor-pointer ${
                isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-slate-400" />
              <span>My Active Food Orders</span>
            </button>

            {/* Quick Cart */}
            <button type="button"
              onClick={() => {
                onOpenCart();
                onClose();
              }}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-colors cursor-pointer ${
                isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-slate-400" />
              <span>Open My Shopping Basket</span>
            </button>
          </div>

        </div>

        {/* Footer info brand */}
        <div className={`p-4 border-t text-center text-[10px] font-mono ${
          isDark ? 'border-slate-800 text-slate-500' : 'text-slate-400'
        }`}>
          FoodMitra Culinary Engine v1.4.2
        </div>
      </div>
    </div>
  );
}
