import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, Search, Filter, Star, Flame, Clock, 
  MapPin, Plus, Minus, Check, ShoppingBag, Sparkles, 
  ChevronRight, Utensils, Award, Bike, Heart, SlidersHorizontal
} from 'lucide-react';
import { MenuItem, Restaurant, CartItem } from '../types';

interface CategoryViewProps {
  categoryName: string;
  restaurants: Restaurant[];
  cart: CartItem[];
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onUpdateCartQuantity: (itemId: string, delta: number) => void;
  onSelectProduct: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  onSelectCategory: (categoryName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onBackToHome: () => void;
  onShowToast: (msg: string) => void;
}

const CATEGORY_META: Record<string, {
  image: string;
  tagline: string;
  icon: string;
  badgeColor: string;
}> = {
  'Pizza': {
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Handcrafted cheesy pizzas, thin crusts & garlic breads fresh from top ovens',
    icon: '🍕',
    badgeColor: 'bg-orange-500',
  },
  'Burger': {
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Juicy patties, melted cheese & toasted brioche buns served with hot fries',
    icon: '🍔',
    badgeColor: 'bg-amber-500',
  },
  'Biryani': {
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Aromatic dum biryani slow-cooked with royal spices, saffron & raita',
    icon: '🍲',
    badgeColor: 'bg-red-500',
  },
  'Chinese': {
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Spicy Schezwan, hot momos, wok-tossed noodles & crispy spring rolls',
    icon: '🥢',
    badgeColor: 'bg-rose-500',
  },
  'South Indian': {
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Crispy ghee dosas, fluffy idlis, medu vada & piping hot authentic sambar',
    icon: '🫓',
    badgeColor: 'bg-yellow-600',
  },
  'Desserts': {
    image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Indulgent chocolate brownies, hot gulab jamuns, cakes & cold ice creams',
    icon: '🍨',
    badgeColor: 'bg-pink-500',
  },
  'Drinks': {
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Refreshing cold brews, thick milkshakes, fruit juices & iced coolers',
    icon: '🥤',
    badgeColor: 'bg-cyan-600',
  },
  'Healthy': {
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Nutritious grain bowls, organic avocado salads, sprouts & protein meals',
    icon: '🥗',
    badgeColor: 'bg-emerald-500',
  },
  'Snacks': {
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Crispy Peri Peri fries, samosas, Tarri Poha & quick street munchies',
    icon: '🍟',
    badgeColor: 'bg-purple-500',
  },
  'North Indian': {
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Rich Paneer Butter Masala, Dal Makhani & garlic butter tandoori naans',
    icon: '🥘',
    badgeColor: 'bg-orange-600',
  },
  'Thali': {
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Wholesome authentic thalis packed with curries, breads, rice & desserts',
    icon: '🍽️',
    badgeColor: 'bg-amber-600',
  },
  'Rolls & Wraps': {
    image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=1000&auto=format&fit=crop&q=80',
    tagline: 'Mouth-watering Kathi rolls, spicy paneer wraps & stuffed shawarma rolls',
    icon: '🌯',
    badgeColor: 'bg-lime-600',
  },
};

const ALL_CATEGORIES = [
  'Pizza', 'Burger', 'Biryani', 'Chinese', 'South Indian',
  'Desserts', 'Drinks', 'Healthy', 'Snacks', 'North Indian',
  'Thali', 'Rolls & Wraps'
];

export default function CategoryView({
  categoryName,
  restaurants,
  cart,
  onAddToCart,
  onUpdateCartQuantity,
  onSelectProduct,
  onSelectRestaurant,
  onSelectCategory,
  theme,
  onBackToHome,
  onShowToast
}: CategoryViewProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [sortBy, setSortBy] = useState<'rating' | 'price-asc' | 'price-desc'>('rating');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  const activeCategory = categoryName || 'Pizza';
  const meta = CATEGORY_META[activeCategory] || {
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80',
    tagline: `Delicious ${activeCategory} prepared fresh by top rated kitchens`,
    icon: '🍴',
    badgeColor: 'bg-orange-500',
  };

  // Helper matcher to find dishes in this category
  const isMatchCategory = (dish: MenuItem, catName: string): boolean => {
    if (!dish || !catName) return false;
    const c = catName.toLowerCase();
    const dc = (dish.category || '').toLowerCase();
    const name = (dish.name || '').toLowerCase();
    const desc = (dish.description || '').toLowerCase();

    if (dc === c) return true;

    if (c === 'pizza') return dc.includes('pizza') || name.includes('pizza') || desc.includes('pizza');
    if (c === 'burger') return dc.includes('burger') || name.includes('burger') || desc.includes('burger');
    if (c === 'biryani') return dc.includes('biryani') || name.includes('biryani') || desc.includes('biryani');
    if (c === 'chinese') return dc.includes('chinese') || dc.includes('momo') || name.includes('momo') || name.includes('noodle') || name.includes('schezwan') || name.includes('chinese') || name.includes('manchurian') || desc.includes('spring roll');
    if (c === 'south indian') return dc.includes('south indian') || name.includes('dosa') || name.includes('idli') || name.includes('vada') || name.includes('uttapam') || name.includes('sambar') || desc.includes('south indian');
    if (c === 'desserts' || c === 'dessert') return dc.includes('dessert') || name.includes('sweet') || name.includes('cake') || name.includes('brownie') || name.includes('ice cream') || name.includes('gulab jamun') || name.includes('halwa') || name.includes('kulfi') || name.includes('rasgulla');
    if (c === 'drinks' || c === 'beverages') return dc.includes('drink') || dc.includes('beverage') || name.includes('drink') || name.includes('coffee') || name.includes('tea') || name.includes('shake') || name.includes('lassi') || name.includes('cooler') || name.includes('soda') || name.includes('mojito') || name.includes('juice');
    if (c === 'healthy') return dc.includes('healthy') || name.includes('salad') || name.includes('healthy') || name.includes('avocado') || name.includes('oats') || name.includes('protein') || desc.includes('organic') || desc.includes('keto');
    if (c === 'snacks') return dc.includes('snack') || dc.includes('side') || name.includes('fries') || name.includes('snack') || name.includes('poha') || name.includes('samosa') || name.includes('pakoda') || name.includes('kachori');
    if (c === 'north indian') return dc.includes('north indian') || dc.includes('saoji') || name.includes('paneer') || name.includes('dal') || name.includes('naan') || name.includes('butter chicken') || name.includes('roti') || name.includes('saoji');
    if (c === 'thali') return dc.includes('thali') || name.includes('thali') || desc.includes('thali') || name.includes('combo');
    if (c === 'rolls & wraps' || c === 'rolls') return dc.includes('roll') || dc.includes('wrap') || name.includes('roll') || name.includes('wrap') || name.includes('kathi');

    return dc.includes(c) || name.includes(c);
  };

  // Flatten dishes matching category
  const categoryDishes = useMemo(() => {
    const list: Array<{ menuItem: MenuItem; restaurant: Restaurant }> = [];
    restaurants.forEach((r) => {
      r.menu.forEach((item) => {
        if (isMatchCategory(item, activeCategory)) {
          list.push({ menuItem: item, restaurant: r });
        }
      });
    });
    return list;
  }, [restaurants, activeCategory]);

  // Filter & Sort
  const filteredDishes = useMemo(() => {
    let list = [...categoryDishes];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.menuItem.name.toLowerCase().includes(q) ||
          d.menuItem.description.toLowerCase().includes(q) ||
          d.restaurant.name.toLowerCase().includes(q)
      );
    }

    // Diet filter
    if (dietFilter === 'veg') {
      list = list.filter((d) => d.menuItem.isVeg);
    } else if (dietFilter === 'non-veg') {
      list = list.filter((d) => !d.menuItem.isVeg);
    }

    // Max Price filter
    if (maxPrice !== null) {
      list = list.filter((d) => d.menuItem.price <= maxPrice);
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'price-asc') return a.menuItem.price - b.menuItem.price;
      if (sortBy === 'price-desc') return b.menuItem.price - a.menuItem.price;
      return (b.menuItem.rating || 4.5) - (a.menuItem.rating || 4.5);
    });

    return list;
  }, [categoryDishes, searchQuery, dietFilter, maxPrice, sortBy]);

  // Find Restaurants serving this category
  const matchingRestaurants = useMemo(() => {
    const restMap = new Map<string, Restaurant>();
    categoryDishes.forEach((d) => {
      restMap.set(d.restaurant.id, d.restaurant);
    });
    return Array.from(restMap.values());
  }, [categoryDishes]);

  // Helper to get cart item quantity
  const getItemCartQuantity = (itemId: string): number => {
    const found = cart.find((ci) => ci.menuItem.id === itemId);
    return found ? found.quantity : 0;
  };

  return (
    <div className={`min-h-screen pb-20 animate-fade-in ${
      isDark ? 'bg-slate-950 text-white' : isWarm ? 'bg-[#fffbeb] text-slate-800' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Top Banner Header */}
      <div className="relative w-full overflow-hidden bg-slate-900 text-white pt-6 pb-12 sm:pb-16 px-4 sm:px-8">
        {/* Background Overlay Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={meta.image}
            alt={activeCategory}
            className="w-full h-full object-cover opacity-25 scale-105 filter blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-slate-900/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col gap-6">
          {/* Back Navigation Button */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-2xl backdrop-blur-md transition-all active:scale-95 cursor-pointer border border-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-orange-400 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full backdrop-blur-md">
              Category Showcase
            </span>
          </div>

          {/* Hero Content */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl sm:text-4xl">{meta.icon}</span>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                  {activeCategory}
                </h1>
              </div>
              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                {meta.tagline}
              </p>
            </div>

            {/* Quick Stats Pill */}
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 sm:p-4 rounded-3xl border border-white/10 shrink-0">
              <div className="flex flex-col">
                <span className="text-2xl font-black text-orange-400">{filteredDishes.length}</span>
                <span className="text-[10px] font-mono uppercase text-slate-300 font-bold">Matching Dishes</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="flex flex-col">
                <span className="text-2xl font-black text-amber-300">{matchingRestaurants.length}</span>
                <span className="text-[10px] font-mono uppercase text-slate-300 font-bold">Top Kitchens</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 -mt-6 relative z-20 space-y-8">
        
        {/* CATEGORY SWITCHER CAROUSEL */}
        <div className={`p-4 rounded-3xl border shadow-lg backdrop-blur-md ${
          isDark ? 'bg-slate-900/90 border-slate-800' : isWarm ? 'bg-amber-50/90 border-amber-200/60' : 'bg-white/90 border-slate-100'
        }`}>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-mono font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              <span>Explore All Categories</span>
            </span>
            <span className="text-[10px] text-slate-400 font-semibold">Click any icon to switch view</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            {ALL_CATEGORIES.map((cat) => {
              const isActive = cat === activeCategory;
              const catIcon = CATEGORY_META[cat]?.icon || '🍴';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border shrink-0 ${
                    isActive
                      ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20 scale-105'
                      : isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        : 'bg-slate-100/80 border-slate-200/80 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <span className="text-base">{catIcon}</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SEARCH, FILTERS & SORTING BAR */}
        <div className={`p-4 sm:p-5 rounded-3xl border shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 ${
          isDark ? 'bg-slate-900 border-slate-800' : isWarm ? 'bg-amber-100/30 border-amber-200/60' : 'bg-white border-slate-100'
        }`}>
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Search within ${activeCategory}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-2xl border transition-all focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-orange-500'
                  : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-orange-500'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Options */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Diet Toggle */}
            <div className={`flex items-center p-1 rounded-2xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                type="button"
                onClick={() => setDietFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  dietFilter === 'all' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setDietFilter('veg')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  dietFilter === 'veg' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-emerald-600'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 border border-white" />
                <span>Veg Only</span>
              </button>
              <button
                type="button"
                onClick={() => setDietFilter('non-veg')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  dietFilter === 'non-veg' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500 hover:text-rose-600'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-400 border border-white" />
                <span>Non-Veg</span>
              </button>
            </div>

            {/* Price Filter Chips */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMaxPrice(maxPrice === 150 ? null : 150)}
                className={`px-3 py-2 rounded-2xl text-[11px] font-bold border transition-all cursor-pointer ${
                  maxPrice === 150
                    ? 'bg-orange-50 border-orange-500 text-orange-600'
                    : isDark ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Under ₹150
              </button>
              <button
                type="button"
                onClick={() => setMaxPrice(maxPrice === 300 ? null : 300)}
                className={`px-3 py-2 rounded-2xl text-[11px] font-bold border transition-all cursor-pointer ${
                  maxPrice === 300
                    ? 'bg-orange-50 border-orange-500 text-orange-600'
                    : isDark ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Under ₹300
              </button>
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className={`px-3 py-2 text-[11px] font-extrabold rounded-2xl border cursor-pointer focus:outline-hidden ${
                isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <option value="rating">Top Rated ⭐</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* DISHES GRID */}
        <div>
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              <span>All {activeCategory} Items</span>
              <span className="text-xs font-bold text-slate-400 font-mono">({filteredDishes.length})</span>
            </h2>

            {(searchQuery || dietFilter !== 'all' || maxPrice !== null) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDietFilter('all');
                  setMaxPrice(null);
                }}
                className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredDishes.length === 0 ? (
            <div className={`p-12 text-center rounded-3xl border flex flex-col items-center justify-center gap-3 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-100 text-slate-500'
            }`}>
              <div className="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-2xl font-bold">
                {meta.icon}
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">No items found in this filter</h3>
              <p className="text-xs max-w-sm">Try clearing your search query or loosening diet/price filters to explore more options.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDietFilter('all');
                  setMaxPrice(null);
                }}
                className="mt-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDishes.map(({ menuItem, restaurant }) => {
                const qty = getItemCartQuantity(menuItem.id);

                return (
                  <div
                    key={`${restaurant.id}-${menuItem.id}`}
                    className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group ${
                      isDark
                        ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                        : isWarm
                          ? 'bg-white border-amber-200/60 hover:border-amber-300'
                          : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Image Container */}
                      <div
                        className="relative h-44 w-full overflow-hidden cursor-pointer bg-slate-100"
                        onClick={() => onSelectProduct(menuItem, restaurant.id, restaurant.name)}
                      >
                        <img
                          src={menuItem.image}
                          alt={menuItem.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

                        {/* Veg / Non-Veg Badge */}
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-200 shadow-xs flex items-center justify-center">
                          <span className={`w-3 h-3 rounded-full border-2 border-white ${menuItem.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        </div>

                        {/* Rating Tag */}
                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1 border border-white/20">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span>{menuItem.rating || '4.5'}</span>
                        </div>

                        {/* Restaurant Name Tag at Bottom of Image */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRestaurant(restaurant.id);
                          }}
                          className="absolute bottom-3 left-3 right-3 text-left bg-black/70 hover:bg-orange-600/90 text-white backdrop-blur-md p-2 rounded-xl border border-white/20 text-[11px] font-bold truncate transition-colors flex items-center justify-between"
                        >
                          <span className="truncate">By {restaurant.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 shrink-0 ml-1" />
                        </button>
                      </div>

                      {/* Content Details */}
                      <div className="p-4 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            onClick={() => onSelectProduct(menuItem, restaurant.id, restaurant.name)}
                            className="font-extrabold text-sm sm:text-base text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors cursor-pointer leading-snug line-clamp-1"
                          >
                            {menuItem.name}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal line-clamp-2 leading-relaxed">
                          {menuItem.description}
                        </p>

                        {/* Meta Tags (Calories / Spice level if available) */}
                        <div className="flex items-center gap-2 pt-1">
                          {menuItem.calories && (
                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                              🔥 {menuItem.calories} kcal
                            </span>
                          )}
                          <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-50 dark:bg-orange-500/10 px-2 py-0.5 rounded-md">
                            {menuItem.category || activeCategory}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Price & Add Controls */}
                    <div className="p-4 pt-0 border-t-0 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-slate-400 font-medium block">Price</span>
                        <span className="text-base font-extrabold text-slate-800 dark:text-white font-mono">
                          ₹{menuItem.price}
                        </span>
                      </div>

                      {/* Quantity Stepper or Add Button */}
                      {qty > 0 ? (
                        <div className="flex items-center bg-orange-500 text-white rounded-2xl p-1 shadow-md shadow-orange-500/20">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQuantity(menuItem.id, -1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-orange-600 rounded-xl transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-black font-mono">{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQuantity(menuItem.id, 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-orange-600 rounded-xl transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(menuItem, restaurant.id, restaurant.name);
                            onShowToast(`Added ${menuItem.name} to cart!`);
                          }}
                          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-xs font-extrabold rounded-2xl transition-all shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>ADD</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* TOP RESTAURANTS FOR THIS CATEGORY */}
        {matchingRestaurants.length > 0 && (
          <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                  Top Kitchens Serving {activeCategory}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Explore top rated restaurants specializing in this delicacy</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {matchingRestaurants.map((r) => (
                <div
                  key={r.id}
                  onClick={() => onSelectRestaurant(r.id)}
                  className={`p-4 rounded-3xl border flex items-center justify-between gap-4 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group ${
                    isDark ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={r.image}
                      alt={r.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-100 dark:border-slate-800"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors truncate">
                        {r.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {r.cuisine}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold">
                        <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                          <Star className="w-3 h-3 fill-emerald-500 text-emerald-500" />
                          <span>{r.rating}</span>
                        </span>
                        <span className="text-slate-400 font-mono">• {r.deliveryTime} mins</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400 flex items-center justify-center shrink-0 group-hover:bg-orange-500 group-hover:text-white transition-all">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
