import React from 'react';
import { Star, Plus, Flame, Sparkles } from 'lucide-react';
import { MenuItem } from '../types';

interface TopDishItem {
  id: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number;
  rating: number;
  isVeg: boolean;
  image: string;
  tag: string;
  description: string;
  calories?: number;
}

const TOP_ORDERED_DISHES: TopDishItem[] = [
  {
    id: 'ns-saoji-chicken',
    name: 'Special Nagpur Saoji Chicken Thali',
    restaurantId: 'nagpur-saoji',
    restaurantName: 'Nagpur Saoji House',
    price: 299,
    rating: 4.9,
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&auto=format&fit=crop&q=60',
    tag: 'Trending #1 🏆',
    description: 'Fiery and authentic Saoji gravy served with roti, basmati rice, and dal fry.',
    calories: 580,
  },
  {
    id: 'ss-masala-dosa',
    name: 'Butter Masala Dosa',
    restaurantId: 'south-spice',
    restaurantName: 'South Indian Spice House',
    price: 99,
    rating: 4.7,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60',
    tag: 'Bestseller 🔥',
    description: 'Crispy golden crepe smeared with yellow butter, stuffed with spiced potato mash.',
    calories: 260,
  },
  {
    id: 'st-lava-cake',
    name: 'Warm Chocolate Lava Cake',
    restaurantId: 'sweet-treats',
    restaurantName: 'Sweet Treats & Cake Shop',
    price: 99,
    rating: 4.8,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop&q=60',
    tag: 'Sweet Tooth 🍫',
    description: 'Decadent warm cake filled with an overflowing center of molten rich chocolate.',
    calories: 290,
  },
  {
    id: 'rs-chicken-roll',
    name: 'Double Egg Chicken Roll',
    restaurantId: 'rolls-station',
    restaurantName: 'Rolls & Wraps Station',
    price: 139,
    rating: 4.5,
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=400&auto=format&fit=crop&q=60',
    tag: 'Crowd Favorite ⭐',
    description: 'Crispy flaky paratha loaded with eggs, grilled chicken chunks, onions, and spicy green chutney.',
    calories: 390,
  },
];

interface TopDishesProps {
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onSelectProduct?: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onShowToast?: (msg: string) => void;
  onViewMore?: () => void;
}

export default function TopDishes({ onAddToCart, theme, onSelectProduct, onShowToast, onViewMore }: TopDishesProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className={`text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2 ${
            isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
          }`}>
            <Flame className="w-6 h-6 text-orange-500 fill-orange-500 animate-pulse" />
            <span>Top Ordered Dishes</span>
          </h3>
          <p className={`text-xs sm:text-sm font-medium ${
            isDark ? 'text-slate-400' : isWarm ? 'text-[#854d0e]' : 'text-slate-500'
          }`}>
            Most loved culinary delights ordered by foodies right now
          </p>
        </div>
        <button 
          onClick={() => {
            if (onViewMore) {
              onViewMore();
            } else {
              onShowToast?.("Showing all 120+ top-ordered gourmet delicacies across our partner kitchens!");
            }
          }}
          className="text-xs font-bold text-orange-500 hover:text-orange-600 cursor-pointer flex items-center gap-1 bg-orange-500/5 px-3 py-1.5 rounded-xl border border-orange-500/10 hover:bg-orange-500/10 transition-all hover:scale-102 shrink-0"
        >
          <span>View More</span>
          <span className="text-[10px] font-mono font-bold">→</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {TOP_ORDERED_DISHES.map((dish) => {
          const menuItem: MenuItem = {
            id: dish.id,
            name: dish.name,
            description: dish.description,
            price: dish.price,
            category: 'Top Ordered',
            image: dish.image,
            calories: dish.calories,
            rating: dish.rating,
            isVeg: dish.isVeg,
          };

          return (
            <div
              key={dish.id}
              onClick={() => onSelectProduct?.(menuItem, dish.restaurantId, dish.restaurantName)}
              className={`group relative rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between cursor-pointer ${
                isDark 
                  ? 'bg-slate-900 border-slate-800 hover:border-orange-500/50 hover:shadow-orange-950/10' 
                  : isWarm 
                    ? 'bg-amber-100/50 border-amber-200 text-[#451a03] hover:shadow-amber-900/5' 
                    : 'bg-white border-slate-100 hover:shadow-slate-200/50'
              }`}
            >
              {/* Image Container with Tag overlay */}
              <div className="relative h-44 w-full overflow-hidden shrink-0">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Veg / Non-Veg Indicator Badge */}
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs p-1 rounded-md border border-slate-100 shadow-3xs flex items-center justify-center">
                  <span className={`w-2.5 h-2.5 rounded-full ${dish.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                </div>

                {/* Frictionless Quick Add Corner Pill-Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(menuItem, dish.restaurantId, dish.restaurantName);
                  }}
                  className="absolute bottom-3 right-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-xs font-black px-3.5 py-1.5 rounded-full flex items-center gap-1 shadow-lg shadow-orange-500/35 transition-all z-20 cursor-pointer hover:scale-105"
                  title="Quick add to basket"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3.5]" />
                  <span>Add</span>
                </button>

                {/* Popularity Banner Tag */}
                <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-lg tracking-wide uppercase shadow-2xs">
                  {dish.tag}
                </span>

                {/* Calories Overlay if available */}
                {dish.calories && (
                  <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-md">
                    {dish.calories} kcal
                  </span>
                )}
              </div>

              {/* content */}
              <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                <div className="flex flex-col gap-1">
                  {/* Restaurant origin */}
                  <span className={`text-[10px] font-mono font-bold tracking-wider uppercase ${
                    isDark ? 'text-orange-400' : 'text-orange-600'
                  }`}>
                    {dish.restaurantName}
                  </span>

                  <h4 className={`text-sm sm:text-base font-black leading-snug group-hover:text-orange-500 transition-colors line-clamp-1 ${
                    isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
                  }`}>
                    {dish.name}
                  </h4>

                  <p className={`text-xs font-medium line-clamp-2 leading-relaxed ${
                    isDark ? 'text-slate-400' : isWarm ? 'text-[#854d0e]/80' : 'text-slate-500'
                  }`}>
                    {dish.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-dashed border-slate-100 dark:border-slate-800 mt-1 shrink-0">
                  <div className="flex flex-col">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Price</span>
                    <span className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>₹{dish.price}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Rating Badge */}
                    <div className="flex items-center gap-1 bg-amber-500 text-white text-xs font-black px-1.5 py-0.5 rounded-md shadow-3xs">
                      <Star className="w-3 h-3 fill-white stroke-none" />
                      <span>{dish.rating}</span>
                    </div>

                    {/* Quick Add Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(menuItem, dish.restaurantId, dish.restaurantName);
                      }}
                      className="p-1.5 bg-orange-500 hover:bg-orange-600 active:scale-90 text-white rounded-lg transition-all shadow-xs shadow-orange-500/20 cursor-pointer flex items-center justify-center group/btn"
                      title="Add to basket"
                    >
                      <Plus className="w-4 h-4 stroke-[3] group-hover/btn:rotate-90 transition-transform duration-200" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
