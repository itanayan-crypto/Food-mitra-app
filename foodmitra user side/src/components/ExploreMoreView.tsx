import React, { useState, useMemo } from 'react';
import { 
  Search, SlidersHorizontal, Star, Flame, Clock, 
  MapPin, ArrowLeft, Plus, Check, Heart, HelpCircle,
  Sparkles, ShieldCheck, Soup, Filter, Utensils, Zap,
  Compass, Award, Bike, ListFilter
} from 'lucide-react';
import { MenuItem, Restaurant } from '../types';

interface ExploreMoreViewProps {
  initialTab?: 'dishes' | 'restaurants';
  restaurants: Restaurant[];
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onSelectProduct: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onBackToHome: () => void;
  onShowToast: (msg: string) => void;
}

export default function ExploreMoreView({
  initialTab = 'dishes',
  restaurants,
  onAddToCart,
  onSelectProduct,
  onSelectRestaurant,
  theme,
  onBackToHome,
  onShowToast
}: ExploreMoreViewProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // Toggle state
  const [activeSubTab, setActiveSubTab] = useState<'dishes' | 'restaurants'>(initialTab);

  // Common Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Dish Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [dishSortBy, setDishSortBy] = useState<'rating' | 'price-asc' | 'price-desc' | 'calories'>('rating');

  // Restaurant Filters
  const [ratingFilter, setRatingFilter] = useState<boolean>(false); // 4.5+
  const [fastDeliveryFilter, setFastDeliveryFilter] = useState<boolean>(false); // <30 mins
  const [freeDeliveryFilter, setFreeDeliveryFilter] = useState<boolean>(false);
  const [restaurantSortBy, setRestaurantSortBy] = useState<'rating' | 'time' | 'price-asc' | 'price-desc'>('rating');

  // Curated collections
  const curatedCollections = [
    { id: 'saoji', title: 'Saoji Spice', icon: '🌶️', desc: 'Nagpur\'s authentic fiery gravies' },
    { id: 'breakfast', title: 'Street Breakfast', icon: '🍳', desc: 'Tarri Poha & South specials' },
    { id: 'guilt-free', title: 'Guilt-Free', icon: '🥗', desc: 'Healthy & high protein meals' },
    { id: 'desserts', title: 'Midnight Sweet', icon: '🧁', desc: 'Decadent cakes & warm treats' }
  ];

  // Helper: Flatten all dishes across all restaurants
  const allDishes = useMemo(() => {
    const list: Array<{ menuItem: MenuItem; restaurantId: string; restaurantName: string }> = [];
    restaurants.forEach(r => {
      r.menu.forEach(item => {
        list.push({
          menuItem: item,
          restaurantId: r.id,
          restaurantName: r.name
        });
      });
    });
    return list;
  }, [restaurants]);

  // Extract all unique categories
  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    allDishes.forEach(d => {
      if (d.menuItem.category) cats.add(d.menuItem.category);
    });
    return ['All', ...Array.from(cats)];
  }, [allDishes]);

  // Filter & Sort Dishes
  const filteredDishes = useMemo(() => {
    let list = [...allDishes];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(d => 
        d.menuItem.name.toLowerCase().includes(q) || 
        d.menuItem.description.toLowerCase().includes(q) ||
        d.restaurantName.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      list = list.filter(d => d.menuItem.category === selectedCategory);
    }

    // Diet filter
    if (dietFilter === 'veg') {
      list = list.filter(d => d.menuItem.isVeg);
    } else if (dietFilter === 'non-veg') {
      list = list.filter(d => !d.menuItem.isVeg);
    }

    // Sorting
    list.sort((a, b) => {
      if (dishSortBy === 'rating') {
        return (b.menuItem.rating || 0) - (a.menuItem.rating || 0);
      }
      if (dishSortBy === 'price-asc') {
        return a.menuItem.price - b.menuItem.price;
      }
      if (dishSortBy === 'price-desc') {
        return b.menuItem.price - a.menuItem.price;
      }
      if (dishSortBy === 'calories') {
        return (b.menuItem.calories || 0) - (a.menuItem.calories || 0);
      }
      return 0;
    });

    return list;
  }, [allDishes, searchQuery, selectedCategory, dietFilter, dishSortBy]);

  // Filter & Sort Restaurants
  const filteredRestaurants = useMemo(() => {
    let list = [...restaurants];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r => 
        r.name.toLowerCase().includes(q) || 
        r.cuisine.toLowerCase().includes(q)
      );
    }

    // Rating filter (4.5+)
    if (ratingFilter) {
      list = list.filter(r => r.rating >= 4.5);
    }

    // Fast Delivery (<30 mins)
    if (fastDeliveryFilter) {
      list = list.filter(r => r.deliveryTime <= 30);
    }

    // Free delivery
    if (freeDeliveryFilter) {
      list = list.filter(r => r.freeDelivery);
    }

    // Sorting
    list.sort((a, b) => {
      if (restaurantSortBy === 'rating') {
        return b.rating - a.rating;
      }
      if (restaurantSortBy === 'time') {
        return a.deliveryTime - b.deliveryTime;
      }
      if (restaurantSortBy === 'price-asc') {
        return a.priceForTwo - b.priceForTwo;
      }
      if (restaurantSortBy === 'price-desc') {
        return b.priceForTwo - a.priceForTwo;
      }
      return 0;
    });

    return list;
  }, [restaurants, searchQuery, ratingFilter, fastDeliveryFilter, freeDeliveryFilter, restaurantSortBy]);

  // Style helper variables
  const cardBg = isDark 
    ? 'bg-slate-900/90 border border-slate-800' 
    : isWarm 
      ? 'bg-[#fdfaf2] border border-amber-100' 
      : 'bg-white border border-slate-100';

  const textPrimary = isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800';
  const textSecondary = isDark ? 'text-slate-400' : isWarm ? 'text-[#854d0e]' : 'text-slate-500';

  // Handle curate click
  const handleCuratedClick = (id: string) => {
    onShowToast(`Filtering our gourmet pool for: ${id.toUpperCase()} Specials!`);
    setActiveSubTab('dishes');
    setSelectedCategory('All');
    
    if (id === 'saoji') {
      setSearchQuery('Saoji');
      setDietFilter('all');
    } else if (id === 'breakfast') {
      setSearchQuery('Poha');
      setDietFilter('all');
    } else if (id === 'guilt-free') {
      setSearchQuery('');
      setDietFilter('veg');
      setDishSortBy('calories');
    } else if (id === 'desserts') {
      setSearchQuery('Cake');
      setDietFilter('all');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Upper Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-orange-500 transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-orange-500 flex items-center gap-2">
            <Compass className="w-7 h-7 text-orange-500 animate-spin-slow" />
            <span>Foodie Discovery Hub</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Explore Nagpur's entire catalog of certified local cuisines, curated dishes, and legendary partner kitchens.
          </p>
        </div>

        {/* Dynamic Selection Toggles */}
        <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200/40 dark:border-slate-700/40 self-start sm:self-auto shadow-inner">
          <button
            onClick={() => {
              setActiveSubTab('dishes');
              setSearchQuery('');
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'dishes'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Gourmet Dishes</span>
          </button>
          
          <button
            onClick={() => {
              setActiveSubTab('restaurants');
              setSearchQuery('');
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'restaurants'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Soup className="w-4 h-4" />
            <span>Partner Kitchens</span>
          </button>
        </div>
      </div>

      {/* Curated Bento Grid Banner Quick-filters */}
      <div className="mb-8">
        <h4 className={`text-xs font-mono font-black uppercase tracking-wider mb-3 flex items-center gap-1 ${
          isDark ? 'text-orange-400' : 'text-orange-600'
        }`}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Curated Nagpur Collections</span>
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {curatedCollections.map((col) => (
            <button
              key={col.id}
              onClick={() => handleCuratedClick(col.id)}
              className={`p-4 rounded-3xl text-left border transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-xs group flex items-start gap-3 ${
                isDark 
                  ? 'bg-slate-900 border-slate-800 hover:border-orange-500/30' 
                  : isWarm 
                    ? 'bg-amber-100/30 border-amber-200/50 hover:bg-amber-100/50' 
                    : 'bg-slate-50/50 border-slate-100 hover:bg-white hover:border-slate-200 shadow-3xs'
              }`}
            >
              <span className="text-2xl group-hover:scale-110 transition-transform shrink-0">{col.icon}</span>
              <div>
                <h5 className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100 group-hover:text-orange-500 transition-colors">
                  {col.title}
                </h5>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal mt-0.5 font-medium">
                  {col.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Dynamic Sidebar with Filters */}
        <div className="lg:col-span-3 flex flex-col gap-6 lg:sticky lg:top-24">
          
          <div className={`p-6 rounded-3xl shadow-3xs ${cardBg}`}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4.5 h-4.5 text-orange-500" />
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Dynamic Filters</h4>
              </div>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setDietFilter('all');
                  setDishSortBy('rating');
                  setRatingFilter(false);
                  setFastDeliveryFilter(false);
                  setFreeDeliveryFilter(false);
                  setRestaurantSortBy('rating');
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-orange-500 transition-colors cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* General Search Input */}
            <div className="mb-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeSubTab === 'dishes' ? "Search for Saoji, Biryani..." : "Search cuisine, restaurant..."}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-orange-500 text-slate-700 dark:text-slate-100 placeholder-slate-400 font-semibold"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* CONDITIONAL SUBSECTION FOR DISHES */}
            {activeSubTab === 'dishes' && (
              <div className="flex flex-col gap-5">
                
                {/* Diet Toggles */}
                <div>
                  <label className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider block mb-2.5">Diet Preference</label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl">
                    {(['all', 'veg', 'non-veg'] as const).map((diet) => (
                      <button
                        key={diet}
                        onClick={() => setDietFilter(diet)}
                        className={`py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                          dietFilter === diet
                            ? diet === 'veg'
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : diet === 'non-veg'
                                ? 'bg-rose-500 text-white shadow-xs'
                                : 'bg-orange-500 text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {diet}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider block mb-2">Food Categories</label>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {allCategories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-orange-500 border-orange-500 text-white shadow-2xs'
                            : 'bg-slate-50/50 dark:bg-slate-950 border-slate-200/50 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dish Sort */}
                <div>
                  <label className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider block mb-2">Sort Dishes By</label>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: 'rating', label: 'Highest Rated 🌟' },
                      { id: 'price-asc', label: 'Price: Low to High 💸' },
                      { id: 'price-desc', label: 'Price: High to Low 💰' },
                      { id: 'calories', label: 'Lower Calories 🌱' }
                    ].map((sort) => (
                      <button
                        key={sort.id}
                        onClick={() => setDishSortBy(sort.id as any)}
                        className={`w-full text-left p-2.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer flex justify-between items-center ${
                          dishSortBy === sort.id
                            ? 'bg-orange-500/5 border-orange-500 text-orange-500 ring-1 ring-orange-500/20'
                            : 'bg-slate-50/20 dark:bg-slate-950 border-slate-150 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <span>{sort.label}</span>
                        {dishSortBy === sort.id && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* CONDITIONAL SUBSECTION FOR RESTAURANTS */}
            {activeSubTab === 'restaurants' && (
              <div className="flex flex-col gap-5">
                
                {/* Specific Filters */}
                <div>
                  <label className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider block mb-2">Kitchen Quick Filters</label>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/40 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 cursor-pointer hover:bg-slate-50 select-none">
                      <input
                        type="checkbox"
                        checked={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.checked)}
                        className="rounded-md border-slate-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Top Rated Only (4.5+ ★)</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/40 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 cursor-pointer hover:bg-slate-50 select-none">
                      <input
                        type="checkbox"
                        checked={fastDeliveryFilter}
                        onChange={(e) => setFastDeliveryFilter(e.target.checked)}
                        className="rounded-md border-slate-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Fast Delivery (≤30 mins)</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/40 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 cursor-pointer hover:bg-slate-50 select-none">
                      <input
                        type="checkbox"
                        checked={freeDeliveryFilter}
                        onChange={(e) => setFreeDeliveryFilter(e.target.checked)}
                        className="rounded-md border-slate-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Free Delivery Available</span>
                    </label>
                  </div>
                </div>

                {/* Sort Restaurant options */}
                <div>
                  <label className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-wider block mb-2">Sort Kitchens By</label>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: 'rating', label: 'Gourmet Rating 🌟' },
                      { id: 'time', label: 'Fastest Delivery Time ⏱️' },
                      { id: 'price-asc', label: 'Cost: Low to High 💸' },
                      { id: 'price-desc', label: 'Cost: High to Low 💰' }
                    ].map((sort) => (
                      <button
                        key={sort.id}
                        onClick={() => setRestaurantSortBy(sort.id as any)}
                        className={`w-full text-left p-2.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer flex justify-between items-center ${
                          restaurantSortBy === sort.id
                            ? 'bg-orange-500/5 border-orange-500 text-orange-500 ring-1 ring-orange-500/20'
                            : 'bg-slate-50/20 dark:bg-slate-950 border-slate-150 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <span>{sort.label}</span>
                        {restaurantSortBy === sort.id && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Hygiene Assurance Badge */}
            <div className="mt-5 pt-4 border-t border-slate-150 dark:border-slate-800/60 flex gap-2.5 items-start">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal font-semibold">
                All Nagpur kitchens and delivery partners hold FSSAI regulatory compliance. Food hygiene is strictly validated.
              </p>
            </div>
          </div>
        </div>

        {/* Right column: The Dynamic Grid display */}
        <div className="lg:col-span-9">
          
          {/* Active Sub Tab: DISHES GRID */}
          {activeSubTab === 'dishes' && (
            <div>
              <div className="flex justify-between items-center mb-5">
                <h3 className={`text-sm font-black uppercase tracking-wider flex items-center gap-1.5 ${
                  isDark ? 'text-white' : 'text-slate-700'
                }`}>
                  <Utensils className="w-4 h-4 text-orange-500" />
                  <span>Available Culinary Delights</span>
                  <span className="text-xs text-slate-400 font-mono font-normal">({filteredDishes.length} items found)</span>
                </h3>
              </div>

              {filteredDishes.length === 0 ? (
                <div className={`p-12 text-center rounded-3xl ${cardBg}`}>
                  <Soup className="w-12 h-12 text-slate-300 mx-auto mb-4 animate-pulse" />
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">No matching dishes discovered</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try resetting your category or search query parameters!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDishes.map(({ menuItem, restaurantId, restaurantName }) => (
                    <div
                      key={menuItem.id}
                      onClick={() => onSelectProduct(menuItem, restaurantId, restaurantName)}
                      className={`group rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between cursor-pointer ${
                        isDark 
                          ? 'bg-slate-900 border-slate-800 hover:border-orange-500/50 hover:shadow-orange-950/10' 
                          : isWarm 
                            ? 'bg-amber-100/40 border-amber-200/60 text-[#451a03] hover:shadow-amber-900/5' 
                            : 'bg-white border-slate-100 hover:shadow-slate-200/50'
                      }`}
                    >
                      {/* Image header with metadata overlays */}
                      <div className="relative h-44 w-full overflow-hidden shrink-0">
                        <img
                          src={menuItem.image}
                          alt={menuItem.name}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        
                        {/* Veg indicator badge */}
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs p-1 rounded-md border border-slate-100 shadow-2xs flex items-center justify-center">
                          <span className={`w-2.5 h-2.5 rounded-full ${menuItem.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                        </div>

                        {/* Quick add corner overlay */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(menuItem, restaurantId, restaurantName);
                            onShowToast(`Added "${menuItem.name}" from ${restaurantName} to your basket!`);
                          }}
                          className="absolute bottom-3 right-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-[10px] font-black px-3.5 py-1.5 rounded-full flex items-center gap-1 shadow-lg shadow-orange-500/35 transition-all z-20 cursor-pointer hover:scale-105"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                          <span>Quick Add</span>
                        </button>

                        {/* Calories info */}
                        {menuItem.calories && (
                          <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md">
                            {menuItem.calories} kcal
                          </span>
                        )}
                      </div>

                      {/* Content details */}
                      <div className="p-4.5 flex flex-col flex-1 justify-between gap-4">
                        <div className="flex flex-col gap-1.5">
                          {/* Restaurant Name */}
                          <div className="flex justify-between items-center">
                            <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                              isDark ? 'text-orange-400' : 'text-orange-600'
                            }`}>
                              {restaurantName}
                            </span>
                            
                            {/* Category tag */}
                            {menuItem.category && (
                              <span className="text-[9px] font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                                {menuItem.category}
                              </span>
                            )}
                          </div>

                          <h4 className={`text-sm sm:text-base font-black leading-snug group-hover:text-orange-500 transition-colors line-clamp-1 ${
                            isDark ? 'text-white' : 'text-slate-800'
                          }`}>
                            {menuItem.name}
                          </h4>

                          <p className={`text-xs font-semibold line-clamp-2 leading-relaxed ${
                            isDark ? 'text-slate-400' : 'text-slate-500'
                          }`}>
                            {menuItem.description}
                          </p>
                        </div>

                        {/* Price footer with high rating */}
                        <div className="flex items-center justify-between pt-3 border-t border-dashed border-slate-150 dark:border-slate-800 mt-1 shrink-0">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Price</span>
                            <span className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>₹{menuItem.price}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Rating badge */}
                            <div className="flex items-center gap-1 bg-amber-500 text-white text-xs font-black px-1.5 py-0.5 rounded-md shadow-2xs">
                              <Star className="w-3 h-3 fill-white stroke-none" />
                              <span>{menuItem.rating || 4.5}</span>
                            </div>

                            {/* Main Add Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(menuItem, restaurantId, restaurantName);
                                onShowToast(`Added "${menuItem.name}" to your basket!`);
                              }}
                              className="p-1.5 bg-orange-500 hover:bg-orange-600 active:scale-90 text-white rounded-lg transition-all shadow-xs cursor-pointer flex items-center justify-center"
                            >
                              <Plus className="w-4 h-4 stroke-[3]" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Sub Tab: RESTAURANTS KITCHENS LIST */}
          {activeSubTab === 'restaurants' && (
            <div>
              <div className="flex justify-between items-center mb-5">
                <h3 className={`text-sm font-black uppercase tracking-wider flex items-center gap-1.5 ${
                  isDark ? 'text-white' : 'text-slate-700'
                }`}>
                  <Soup className="w-4 h-4 text-orange-500" />
                  <span>Nagpur Certified Kitchen Partners</span>
                  <span className="text-xs text-slate-400 font-mono font-normal">({filteredRestaurants.length} kitchens found)</span>
                </h3>
              </div>

              {filteredRestaurants.length === 0 ? (
                <div className={`p-12 text-center rounded-3xl ${cardBg}`}>
                  <ListFilter className="w-12 h-12 text-slate-300 mx-auto mb-4 animate-pulse" />
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">No partner kitchens discovered</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try disabling some of your active filter checkmarks!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredRestaurants.map((rest) => (
                    <div
                      key={rest.id}
                      onClick={() => onSelectRestaurant(rest.id)}
                      className={`group rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col md:flex-row cursor-pointer ${
                        isDark 
                          ? 'bg-slate-900 border-slate-800 hover:border-orange-500/50 hover:shadow-orange-950/10' 
                          : isWarm 
                            ? 'bg-amber-100/40 border-amber-200/60 text-[#451a03] hover:shadow-amber-900/5' 
                            : 'bg-white border-slate-100 hover:shadow-slate-200/50'
                      }`}
                    >
                      {/* Left: Banner Cover */}
                      <div className="relative h-44 md:h-full md:w-44 overflow-hidden shrink-0">
                        <img
                          src={rest.image}
                          alt={rest.name}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        
                        {/* Discount Banner Tag */}
                        {rest.discount && (
                          <span className="absolute top-3 left-3 bg-orange-500 text-white text-[9px] font-black px-2.5 py-1 rounded-lg uppercase shadow-2xs tracking-wider">
                            {rest.discount}
                          </span>
                        )}

                        {/* Free Delivery overlay label */}
                        {rest.freeDelivery && (
                          <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[8px] font-extrabold px-2 py-0.5 rounded">
                            FREE DELIVERY
                          </span>
                        )}
                      </div>

                      {/* Right: Content Details */}
                      <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            {/* Rating badge */}
                            <div className="flex items-center gap-1 bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-2xs">
                              <Star className="w-3.5 h-3.5 fill-white stroke-none" />
                              <span>{rest.rating}</span>
                            </div>

                            <span className="text-[10px] text-slate-400 font-mono font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{rest.deliveryTime} mins</span>
                            </span>
                          </div>

                          <h4 className={`text-base font-black group-hover:text-orange-500 transition-colors mt-2 ${
                            isDark ? 'text-white' : 'text-slate-800'
                          }`}>
                            {rest.name}
                          </h4>

                          <p className="text-xs text-slate-400 font-medium leading-relaxed">
                            {rest.cuisine}
                          </p>

                          <p className="text-[10px] text-slate-500 font-semibold mt-1">
                            Average Cost: <span className="font-bold text-slate-600 dark:text-slate-300">₹{rest.priceForTwo} for two</span>
                          </p>
                        </div>

                        {/* CTA button to visit kitchen menu */}
                        <div className="pt-3 border-t border-dashed border-slate-150 dark:border-slate-800 flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {rest.menu.length} Gourmet Dishes
                          </span>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectRestaurant(rest.id);
                            }}
                            className="text-[10px] font-black uppercase tracking-wider text-orange-500 hover:text-orange-600 flex items-center gap-1 bg-orange-500/10 px-3 py-1.5 rounded-xl transition-all"
                          >
                            <span>Open Menu</span>
                            <span>→</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
