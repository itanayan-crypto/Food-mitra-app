import React, { useState } from 'react';
import { ArrowLeft, Star, Clock, ShoppingBag, Check, Award, Flame, Search } from 'lucide-react';
import { Restaurant, MenuItem } from '../types';

interface RestaurantDetailProps {
  restaurant: Restaurant | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  cartItems: any[];
  theme: 'light' | 'dark' | 'warm';
  onSelectProduct?: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
}

export default function RestaurantDetail({
  restaurant,
  onClose,
  onAddToCart,
  cartItems,
  theme,
  onSelectProduct,
}: RestaurantDetailProps) {
  const [vegOnly, setVegOnly] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');

  if (!restaurant) return null;

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // Filter menu based on Veg Toggle and Search Input
  const filteredMenu = restaurant.menu.filter((item) => {
    const matchesVeg = !vegOnly || item.isVeg;
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
                          item.description.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesVeg && matchesSearch;
  });

  const getItemQuantity = (itemId: string) => {
    const found = cartItems.find((item) => item.menuItem.id === itemId);
    return found ? found.quantity : 0;
  };

  return (
    <div className={`w-full font-sans rounded-3xl overflow-hidden border transition-all ${
      isDark 
        ? 'bg-slate-900 border-slate-800 text-white' 
        : isWarm 
          ? 'bg-[#fffdf7] border-[#fef3c7] text-[#451a03]' 
          : 'bg-white border-slate-100 text-slate-800'
    }`}>
      
      {/* Top action header for going back */}
      <div className={`p-4 sm:p-5 flex items-center justify-between border-b ${
        isDark ? 'border-slate-800 bg-slate-950/30' : isWarm ? 'border-amber-100 bg-amber-50/20' : 'border-slate-100 bg-slate-50/50'
      }`}>
        <button
          onClick={onClose}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer hover:scale-102 active:scale-98 ${
            isDark 
              ? 'bg-slate-850 border-slate-700 text-slate-200 hover:bg-slate-800' 
              : isWarm 
                ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03] hover:bg-[#fdf4e3]' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-orange-500" />
          <span>Back to All Restaurants</span>
        </button>

        <span className={`text-xs font-mono font-bold tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          NOW BROWSING: {restaurant.name.toUpperCase()}
        </span>
      </div>

      {/* Full Width Graphic Banner */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        <img
          src={restaurant.image || "https://placehold.co/1200x600?text=Restaurant+Photo"}
          alt={restaurant.name}
          onError={(event) => {
            event.currentTarget.src = "https://placehold.co/1200x600?text=Restaurant+Photo";
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        {/* Banner Quick Badge Overlay */}
        <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col gap-1.5">
          <span className="bg-orange-500 text-white text-[10px] font-extrabold px-3 py-1 rounded-lg uppercase tracking-wider mb-1.5 self-start shadow-md">
            {restaurant.discount}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow-sm">
            {restaurant.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-semibold drop-shadow-xs">{restaurant.cuisine}</p>
          
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-mono font-bold">
            <div className="flex items-center gap-1 bg-emerald-500 text-white px-2.5 py-1 rounded-md shadow-sm">
              <Star className="w-3.5 h-3.5 fill-white stroke-none" />
              <span>{restaurant.rating} Rating</span>
            </div>
            <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1 rounded-md backdrop-blur-xs">
              <Clock className="w-4 h-4 text-orange-400" />
              <span>{restaurant.deliveryTime} mins express</span>
            </div>
            {restaurant.freeDelivery && (
              <span className="bg-orange-500/10 border border-orange-500/30 text-orange-400 px-2.5 py-1 rounded-md backdrop-blur-xs">
                ★ FREE DELIVERY
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Toolbar Search / Veg Filter */}
      <div className={`p-5 sm:p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? 'border-slate-800 bg-slate-950/10' : isWarm ? 'border-amber-100 bg-amber-50/10' : 'border-slate-100 bg-slate-50/20'
      }`}>
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Search within menu..."
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
            className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-orange-500 transition-all ${
              isDark 
                ? 'bg-slate-850 border-slate-750 text-white placeholder-slate-500' 
                : isWarm 
                  ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03] placeholder-amber-800/40' 
                  : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
            }`}
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-3">
          <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Vegetarian Options Only
          </span>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={() => setVegOnly(!vegOnly)}
              className="sr-only peer"
            />
            <div className={`w-10 h-5 rounded-full transition-all peer-checked:bg-emerald-500 relative ${
              isDark ? 'bg-slate-800' : 'bg-slate-200'
            } after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5`} />
          </label>
        </div>
      </div>

      {/* Menu List */}
      <div className="p-6 sm:p-8 flex flex-col gap-6">
        <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
          Gourmet Chef's Menu ({filteredMenu.length} items)
        </h3>

        {filteredMenu.length === 0 ? (
          <div className={`p-8 rounded-2xl text-center border ${
            isDark ? 'bg-slate-850/50 border-slate-800' : isWarm ? 'bg-[#fdfbf7] border-amber-200/40' : 'bg-slate-50 border-slate-100'
          }`}>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No matching delicacies</p>
            <p className="text-xs text-slate-500 mt-1">Try resetting the veg toggle or search keyword.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMenu.map((item) => {
              const quantity = getItemQuantity(item.id);
              return (
                <div 
                  key={item.id} 
                  onClick={() => onSelectProduct?.(item, restaurant.id, restaurant.name)}
                  className={`p-4 sm:p-5 rounded-3xl border flex gap-4 items-start transition-all hover:scale-[1.005] cursor-pointer ${
                    isDark 
                      ? 'bg-slate-850/40 border-slate-800/80 hover:border-slate-800' 
                      : isWarm 
                        ? 'bg-[#fdfbf3]/60 border-amber-200/30 hover:border-amber-200/60' 
                        : 'bg-slate-50/50 border-slate-100 hover:border-slate-150'
                  }`}
                >
                  {/* Dish Info */}
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`w-3.5 h-3.5 border rounded-xs flex items-center justify-center p-0.5 shrink-0 ${
                        item.isVeg ? 'border-emerald-500' : 'border-red-500'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                        }`} />
                      </span>
                      <h4 className="text-sm sm:text-base font-extrabold truncate">
                        {item.name}
                      </h4>
                      {item.rating >= 4.8 && (
                        <span className="flex items-center gap-0.5 text-[9px] text-orange-600 font-extrabold bg-orange-500/10 px-1.5 py-0.5 rounded-md uppercase tracking-wide">
                          Best Seller
                        </span>
                      )}
                    </div>
                    
                    <span className="text-orange-500 font-extrabold text-sm font-mono mt-1">
                      ₹{item.price}
                    </span>
                    
                    <p className={`text-xs mt-2 leading-relaxed font-semibold line-clamp-2 ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      {item.description}
                    </p>

                    <div className="flex items-center gap-3 mt-3 text-[10px] font-mono font-bold text-slate-400">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3 text-orange-500" /> {item.calories} kcal
                      </span>
                      <span>•</span>
                      <span>⭐ {item.rating} Rating</span>
                    </div>
                  </div>

                  {/* Dish Graphic and Cart Controls */}
                  <div className="w-24 sm:w-28 shrink-0 flex flex-col items-center gap-2">
                    <div className="w-full h-20 sm:h-24 rounded-2xl overflow-hidden border border-slate-200/10 bg-slate-100 shadow-2xs">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="relative -mt-6" onClick={(e) => e.stopPropagation()}>
                      {quantity > 0 ? (
                        <div className="flex items-center bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-orange-600 font-extrabold font-mono rounded-lg px-2 py-1 shadow-md gap-2 text-xs">
                          <button
                            onClick={() => onAddToCart(item, restaurant.id, restaurant.name)}
                            className="hover:text-orange-800 dark:hover:text-orange-400 px-1 font-bold shrink-0 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-slate-800 dark:text-white">{quantity}</span>
                          <button
                            onClick={() => onAddToCart(item, restaurant.id, restaurant.name)}
                            className="hover:text-orange-800 dark:hover:text-orange-400 px-1 font-bold shrink-0 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onAddToCart(item, restaurant.id, restaurant.name)}
                          className="px-4 py-1.5 bg-white hover:bg-orange-55 text-orange-600 hover:text-orange-700 font-extrabold font-mono text-xs rounded-lg shadow-sm hover:shadow-md border border-orange-100 hover:border-orange-200 transition-all cursor-pointer flex items-center gap-1 uppercase tracking-wider"
                        >
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info Banner */}
      <div className={`p-6 border-t ${
        isDark ? 'border-slate-800 bg-slate-950/30' : isWarm ? 'border-amber-100 bg-amber-50/20' : 'border-slate-100 bg-slate-50/50'
      }`}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-semibold text-center sm:text-left">
          <span>50% flat discount applied automatically</span>
          <span className={`font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>✓ Nagpur Food Safety Approved Kitchen</span>
        </div>
      </div>

    </div>
  );
}