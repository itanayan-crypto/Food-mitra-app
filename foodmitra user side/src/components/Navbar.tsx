import React, { useState } from 'react';
import { 
  ShoppingBag, Search, MapPin, ChevronDown, ClipboardList, Sparkles, User, Menu, X, Sun, Moon, Coffee,
  BadgeCheck, LogOut, Users, ChefHat, HeartPulse, Landmark, Calendar, Truck, Navigation
} from 'lucide-react';
import logo from '../assets/food_mytra_exact.svg';
import LocationPickerModal from './LocationPickerModal';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onTabChange: (tab: string) => void;
  activeTab: string;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeOrdersCount: number;
  theme: 'light' | 'dark' | 'warm';
  onThemeChange: (theme: 'light' | 'dark' | 'warm') => void;
  onOpenSidebar: () => void;
  user: { name: string; email: string; phone?: string } | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onScrollToSection: (id: string) => void;
  rewardPoints: number;
}

const CITIES = ['Nagpur, Maharashtra', 'Mumbai, Maharashtra', 'Pune, Maharashtra', 'Delhi, NCR', 'Bengaluru, Karnataka'];

export default function Navbar({
  cartCount,
  onOpenCart,
  onTabChange,
  activeTab,
  selectedCity,
  onSelectCity,
  searchQuery,
  onSearchChange,
  activeOrdersCount,
  theme,
  onThemeChange,
  onOpenSidebar,
  user,
  onOpenLogin,
  onLogout,
  onScrollToSection,
  rewardPoints,
}: NavbarProps) {
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const services = [
    { 
      name: 'AI Mood Recommendation', 
      desc: 'Smart food recommendations based on feeling', 
      icon: <Sparkles className="w-4 h-4 text-orange-500" />,
      action: () => onScrollToSection('mood-culinary-panel')
    },
    { 
      name: 'Group Ordering Platform', 
      desc: 'Coordinate collective meals and split bill', 
      icon: <Users className="w-4 h-4 text-indigo-500" />,
      action: () => onScrollToSection('all-services-panel')
    },
    { 
      name: 'Homemade & Tiffin Support', 
      desc: 'Authentic local home kitchens & tiffins', 
      icon: <ChefHat className="w-4 h-4 text-emerald-500" />,
      action: () => onScrollToSection('all-services-panel')
    },
    { 
      name: 'Smart Health Food Filter', 
      desc: 'Calorie, vegan, organic nutrient matching', 
      icon: <HeartPulse className="w-4 h-4 text-teal-500" />,
      action: () => onScrollToSection('mood-culinary-panel')
    },
    { 
      name: 'Catering Services', 
      desc: 'Gourmet group arrangements for parties', 
      icon: <Landmark className="w-4 h-4 text-rose-500" />,
      action: () => onScrollToSection('all-services-panel')
    },
    { 
      name: 'Smart Subscriptions', 
      desc: 'Flexible weekly and monthly food calendars', 
      icon: <Calendar className="w-4 h-4 text-amber-500" />,
      action: () => onScrollToSection('all-services-panel')
    },
    { 
      name: 'Hyperlocal Rapid Delivery', 
      desc: 'Flash courier mapped fresh from Nagpur', 
      icon: <Truck className="w-4 h-4 text-blue-500" />,
      action: () => onScrollToSection('all-services-panel')
    }
  ];

  // Toggle/cycle through the three theme presets
  const cycleTheme = () => {
    if (theme === 'light') {
      onThemeChange('dark');
    } else if (theme === 'dark') {
      onThemeChange('warm');
    } else {
      onThemeChange('light');
    }
  };

  // Helper to get corresponding theme icon
  const getThemeIcon = () => {
    if (theme === 'light') return <Sun className="w-5 h-5 text-amber-500 fill-amber-100" />;
    if (theme === 'dark') return <Moon className="w-5 h-5 text-indigo-400 fill-indigo-950/20" />;
    return <Coffee className="w-5 h-5 text-[#854d0e]" />;
  };

  // Helper to get corresponding theme display name
  const getThemeName = () => {
    if (theme === 'light') return 'Light';
    if (theme === 'dark') return 'Dark';
    return 'Warm';
  };

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 border-b shadow-sm ${
      isDark 
        ? 'bg-slate-900 border-slate-800 text-white shadow-slate-950/40' 
        : isWarm 
          ? 'bg-[#fffdf5]/95 border-[#fef3c7] text-[#451a03] shadow-amber-900/5' 
          : 'bg-white border-slate-100 text-slate-800'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo & Sidebar Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSidebar}
              className={`hidden md:flex p-2.5 rounded-xl border transition-all cursor-pointer hover:scale-105 active:scale-95 items-center justify-center ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-850' 
                  : isWarm 
                    ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03] hover:bg-[#fdf4e3]' 
                    : 'bg-slate-50 border-slate-150 text-slate-700 hover:bg-slate-100'
              }`}
              title="Open Services Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 cursor-pointer shrink-0 animate-fade-in" onClick={() => { onTabChange('home'); setIsMobileMenuOpen(false); }}>
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md shadow-orange-200 dark:shadow-none overflow-hidden">
                  <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className={`text-2xl font-extrabold tracking-tight flex items-center gap-0.5 leading-none ${
                    isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
                  }`}>
                    Food<span className="text-orange-500">Mitra</span>
                  </span>
                  <p className={`text-[8px] font-mono tracking-widest mt-1.5 leading-none ${
                    isDark ? 'text-slate-400' : 'text-slate-500/75'
                  }`}>AI CULINARY ENGINE</p>
                </div>
              </div>

              {/* Location indicator directly below logo in mobile frame */}
              <button 
                type="button"
                onClick={() => setIsLocationModalOpen(true)}
                className="md:hidden flex items-center gap-1 mt-1 pl-1 cursor-pointer select-none text-left group hover:opacity-80 transition-opacity"
              >
                <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                <span className={`text-[10px] font-bold truncate max-w-[130px] ${
                  !selectedCity ? 'text-orange-500 font-extrabold' :
                  isDark ? 'text-slate-300' : isWarm ? 'text-[#451a03]/80' : 'text-slate-600'
                }`}>
                  {selectedCity || 'Set Location'}
                </span>
              </button>
            </div>
          </div>

          {/* Location Picker (Desktop - Interactive Map Modal) */}
          <div className="relative hidden md:block shrink-0">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer hover:scale-[1.02] active:scale-98 ${
                !selectedCity ? 'bg-orange-500/10 border-orange-500/40 text-orange-600 dark:text-orange-400' :
                isDark 
                  ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-200' 
                  : isWarm 
                    ? 'bg-[#fefaf0] hover:bg-[#fdf4e3] border-[#fef3c7] text-[#451a03]' 
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
              title="Click to select or search pin on delivery map"
            >
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 animate-bounce" style={{ animationDuration: '3s' }} />
              <div className="flex flex-col text-left max-w-[190px]">
                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 leading-none">Deliver To</span>
                <span className="truncate text-xs font-extrabold">{selectedCity || 'Select Location on Map'}</span>
              </div>
            </button>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="flex-1 max-w-sm relative hidden sm:block">
            <input
              type="text"
              placeholder="Search food, restaurants, cuisines..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className={`w-full pl-4 pr-10 py-2 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500' 
                  : isWarm 
                    ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03] placeholder-amber-800/40' 
                    : 'bg-slate-50 border-slate-150 text-slate-700 placeholder-slate-400'
              }`}
            />
            <Search className="w-4.5 h-4.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Actions - Desktop View */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Change Button */}
            <button type="button"
              onClick={cycleTheme}
              title={`Switch Theme (Current: ${getThemeName()})`}
              className={`p-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center border ${
                isDark 
                  ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800' 
                  : isWarm 
                    ? 'bg-[#fefaf0] border-[#fef3c7] hover:bg-[#fdf4e3]' 
                    : 'bg-slate-50 border-slate-150 hover:bg-slate-100'
              }`}
            >
              {getThemeIcon()}
              <span className="text-[11px] font-bold ml-1.5 hidden lg:inline">{getThemeName()} Mode</span>
            </button>



            {/* Orders Tab */}
            <button type="button"
              onClick={() => onTabChange('orders')}
              className={`p-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 relative cursor-pointer ${
                activeTab === 'orders' 
                  ? 'text-orange-500 bg-orange-500/10' 
                  : isDark 
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/40' 
                    : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="w-5 h-5" />
              <span>Orders</span>
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold animate-pulse">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button type="button"
              onClick={onOpenCart}
              className="p-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 relative shadow-md shadow-slate-200 dark:shadow-none cursor-pointer hover:scale-[1.02]"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Cart</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-md font-mono font-bold">
                {cartCount}
              </span>
            </button>

            {/* Profile Avatar & Login options */}
            <div className="flex items-center gap-2 border-l border-slate-100 dark:border-slate-800 pl-3">
              {user ? (
                <div 
                  onClick={onOpenSidebar}
                  title="Open Account details"
                  className="w-9 h-9 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center font-extrabold text-sm cursor-pointer border border-orange-600/30 transition-all hover:scale-105"
                >
                  {user.name[0].toUpperCase()}
                </div>
              ) : (
                <button type="button"
                  onClick={onOpenLogin}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all hover:scale-102 active:scale-98 cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-750'
                      : isWarm
                        ? 'bg-[#fdf9f0] border-amber-200 text-[#451a03] hover:bg-[#fdf0d5]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-4 h-4 text-orange-500" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>

          {/* Hamburger Mobile Toggle (Shown ONLY on Mobile Frame instead of Profile & Cart) */}
          <div className="md:hidden flex items-center gap-2">
            {/* Theme Change Quick Toggle in Mobile Header */}
            <button type="button"
              onClick={cycleTheme}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700' 
                  : isWarm 
                    ? 'bg-[#fefaf0] border-[#fef3c7]' 
                    : 'bg-slate-50 border-slate-150'
              }`}
            >
              {getThemeIcon()}
            </button>

            {/* Explicit Shopping Cart Mobile Header Icon */}
            <button type="button"
              onClick={onOpenCart}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer relative ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700 text-white' 
                  : isWarm 
                    ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03]' 
                    : 'bg-slate-50 border-slate-150 text-slate-700'
              }`}
              title="Open active basket"
            >
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-[10px] w-5.5 h-5.5 rounded-md flex items-center justify-center font-mono font-black shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Real Hamburger Toggle */}
            <button
              type="button"
              id="hamburger-menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl shadow-md cursor-pointer flex items-center justify-center transition-all"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6 stroke-[2.5]" /> : <Menu className="w-6 h-6 stroke-[2.5]" />}
            </button>
          </div>

        </div>
      </div>

      {/* Expandable Hamburger Menu Drawer for Mobile Devices */}
      {isMobileMenuOpen && (
        <div className={`md:hidden border-t animate-slide-down shadow-xl transition-all ${
          isDark 
            ? 'bg-slate-900 border-slate-800 text-white' 
            : isWarm 
              ? 'bg-[#fffdf5] border-[#fef3c7] text-[#451a03]' 
              : 'bg-white border-slate-100 text-slate-800'
        }`}>
          <div className="px-5 py-6 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
            {/* Location selector */}
            <div className="flex flex-col gap-2">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Current Delivery Location:</span>
              <button
                type="button"
                onClick={() => {
                  setIsLocationModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-4 h-4 text-orange-500 shrink-0 animate-bounce" style={{ animationDuration: '3s' }} />
                  <span className="truncate">{selectedCity || 'Select Location on Map'}</span>
                </div>
                <span className="text-[10px] font-mono text-orange-500 font-extrabold bg-orange-500/10 px-2 py-0.5 rounded-md shrink-0">MAP</span>
              </button>
            </div>

            {/* Main Menu Links */}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">


              {/* Live Tracker / Orders Option */}
              <button type="button"
                onClick={() => {
                  onTabChange('orders');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-xl text-sm font-extrabold flex items-center justify-between transition-colors ${
                  activeTab === 'orders' 
                    ? 'bg-orange-500 text-white' 
                    : isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-5 h-5" />
                  <span>My Active Orders</span>
                </div>
                {activeOrdersCount > 0 && (
                  <span className="bg-green-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold animate-pulse">
                    {activeOrdersCount}
                  </span>
                )}
              </button>

              {/* Shopping Cart Option */}
              <button type="button"
                onClick={() => {
                  onOpenCart();
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-xl text-sm font-extrabold flex items-center justify-between transition-colors ${
                  isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-5 h-5" />
                  <span>Shopping Basket</span>
                </div>
                <span className="bg-orange-500 text-white text-xs px-2.5 py-0.5 rounded-md font-mono font-bold">
                  {cartCount} items
                </span>
              </button>
            </div>

            {/* Visual Loyalty Points Card for Mobile Frame */}
            <div className="flex flex-col gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className={`text-[10px] font-mono font-black tracking-widest uppercase ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}>Loyalty Coins Balance</span>
              
              <div 
                onClick={() => {
                  onTabChange('rewards-points');
                  setIsMobileMenuOpen(false);
                }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 p-4 text-white shadow-md cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                {/* Decorative background circle */}
                <div className="absolute right-0 bottom-0 translate-y-1/3 translate-x-1/3 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-mono font-black uppercase tracking-widest opacity-85 leading-none">FoodMitra Club</span>
                    <span className="text-xl font-black mt-2 leading-none flex items-center gap-1.5">
                      🌟 {rewardPoints} <span className="text-xs font-medium opacity-90">Mitra Coins</span>
                    </span>
                  </div>
                  <span className="text-[10px] font-extrabold bg-white/25 backdrop-blur-md px-2.5 py-1 rounded-lg">REDEEM</span>
                </div>
                
                {/* Loyalty Tier Progress or subtext */}
                <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-center text-[10px]">
                  <span className="font-medium opacity-85">Tier: Mitra Premium Elite</span>
                  <span className="font-mono font-extrabold text-[9px] tracking-wide uppercase bg-emerald-500 text-white px-2 py-0.5 rounded-md">ACTIVE</span>
                </div>
              </div>
            </div>

            {/* Loyalty & Rewards Options in Mobile Frame */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className={`text-[10px] font-mono font-black tracking-widest uppercase ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}>Loyalty & Rewards</span>
              <div className="grid grid-cols-1 gap-2">
                <button type="button"
                  onClick={() => {
                    onTabChange('rewards-points');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                    isDark 
                      ? 'bg-slate-850/50 border-slate-800 hover:bg-slate-800/80' 
                      : isWarm 
                        ? 'bg-[#fdfbf5] border-amber-200/30 hover:bg-[#faf6e3]' 
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-amber-500/5 mt-0.5 shrink-0">
                    <span className="text-amber-500 text-xs">🎁</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-extrabold leading-snug">Rewards System</span>
                    <span className={`text-[9px] leading-tight font-medium truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>Claim food vouchers with your points</span>
                  </div>
                </button>

                <button type="button"
                  onClick={() => {
                    onTabChange('coupons-offers');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                    isDark 
                      ? 'bg-slate-850/50 border-slate-800 hover:bg-slate-800/80' 
                      : isWarm 
                        ? 'bg-[#fdfbf5] border-amber-200/30 hover:bg-[#faf6e3]' 
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-orange-500/5 mt-0.5 shrink-0">
                    <span className="text-orange-500 text-xs">🏷️</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-extrabold leading-snug">Coupons & Offers</span>
                    <span className={`text-[9px] leading-tight font-medium truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>Active discounts, promo codes, deals</span>
                  </div>
                </button>

                <button type="button"
                  onClick={() => {
                    onTabChange('refer-earn');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                    isDark 
                      ? 'bg-slate-850/50 border-slate-800 hover:bg-slate-800/80' 
                      : isWarm 
                        ? 'bg-[#fdfbf5] border-amber-200/30 hover:bg-[#faf6e3]' 
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-blue-500/5 mt-0.5 shrink-0">
                    <span className="text-blue-500 text-xs">👥</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-extrabold leading-snug">Refer & Earn</span>
                    <span className={`text-[9px] leading-tight font-medium truncate ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>Get 500 free coins per successful invite</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Mitra Smart Services (Added from left sidebar) */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className={`text-[10px] font-mono font-black tracking-widest uppercase ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}>Mitra Smart Services</span>

              <div className="grid grid-cols-1 gap-2">
                {services.map((serv, index) => (
                  <button type="button"
                    key={index}
                    onClick={() => {
                      serv.action();
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                      isDark 
                        ? 'bg-slate-850/50 border-slate-800 hover:bg-slate-800/80' 
                        : isWarm 
                          ? 'bg-[#fdfbf5] border-amber-200/30 hover:bg-[#faf6e3]' 
                          : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-orange-500/5 mt-0.5 shrink-0">
                      {serv.icon}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-extrabold leading-snug">{serv.name}</span>
                      <span className={`text-[9px] leading-tight font-medium truncate ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}>{serv.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Profile Avatar / Login options with Loyalty, Phone, & Logout */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
              {user ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-11 h-11 bg-orange-500 text-white rounded-full flex items-center justify-center font-black text-base border border-orange-600/30 shrink-0"
                    >
                      {user.name[0].toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-extrabold truncate">{user.name}</span>
                      <span className={`text-[10px] font-mono truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{user.email}</span>
                    </div>
                  </div>

                  <div className={`pt-2.5 border-t flex flex-col gap-1.5 text-xs font-semibold ${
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

                  <button type="button" 
                    onClick={() => {
                      onLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl text-xs font-bold border border-rose-500/20 hover:border-rose-600 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out of Account</span>
                  </button>
                </div>
              ) : (
                <button type="button"
                  onClick={() => { onOpenLogin(); setIsMobileMenuOpen(false); }}
                  className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/10 transition-all flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}
      {/* Interactive Map Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={selectedCity}
        onSelectLocation={(loc) => onSelectCity(loc)}
        theme={theme}
      />
    </header>
  );
}
