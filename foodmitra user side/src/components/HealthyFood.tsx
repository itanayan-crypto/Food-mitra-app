import React from 'react';
import { Star, Plus, Leaf, Activity, ShieldAlert } from 'lucide-react';
import { MenuItem } from '../types';

interface HealthyDishItem {
  id: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number;
  rating: number;
  isVeg: boolean;
  image: string;
  tag: string;
  benefit: string;
  description: string;
  calories: number;
}

const HEALTHY_DISHES: HealthyDishItem[] = [
  {
    id: 'gg-quinoa',
    name: 'Quinoa Avocado Garden Salad',
    restaurantId: 'green-garden',
    restaurantName: 'Green Garden Salads & Diet',
    price: 199,
    rating: 4.6,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=60',
    tag: 'Superfood 🥑',
    benefit: 'Fiber Rich • Gluten Free',
    description: 'Fluffy white quinoa tossed with Haas avocado cubes, cucumber, cherry tomatoes, and loaded with virgin olive oil dressing.',
    calories: 180,
  },
  {
    id: 'gg-paneer-bowl',
    name: 'High Protein Grilled Paneer Salad',
    restaurantId: 'green-garden',
    restaurantName: 'Green Garden Salads & Diet',
    price: 189,
    rating: 4.5,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60',
    tag: 'Muscle Builder 💪',
    benefit: 'High Protein • Keto Friendly',
    description: 'Cottage cheese blocks herb-marinated and grilled to perfection, served over a bed of spinach, broccoli, and lemon vinaigrette.',
    calories: 220,
  },
  {
    id: 'fc-avocado',
    name: 'Smashed Avocado Toast',
    restaurantId: 'food-cafe',
    restaurantName: 'Food Cafe',
    price: 189,
    rating: 4.6,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=60',
    tag: 'Heart Healthy 💚',
    benefit: 'Healthy Fats • Whole Wheat',
    description: 'Toasted organic sourdough topped with seasoned smashed Haas avocado, cherry tomatoes, and microgreens.',
    calories: 190,
  },
  {
    id: 'healthy-detox-juice',
    name: 'Cold-Pressed Green Detox Juice',
    restaurantId: 'green-garden',
    restaurantName: 'Green Garden Salads & Diet',
    price: 119,
    rating: 4.8,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400&auto=format&fit=crop&q=60',
    tag: 'Detoxifying 🥬',
    benefit: 'Antioxidant Boost • Low Sugar',
    description: 'Cold-pressed organic spinach, green apple, cucumber, mint, celery, and freshly squeezed lemon juice.',
    calories: 95,
  },
  {
    id: 'ss-idli',
    name: 'Steamed Rava Idli Sambar',
    restaurantId: 'south-spice',
    restaurantName: 'South Indian Spice House',
    price: 69,
    rating: 4.6,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60',
    tag: 'Light & Easy ☀️',
    benefit: 'Steamed • Low Fat',
    description: 'Two fluffy steamed semolina cakes served with piping-hot vegetable sambar and our signature wet coconut chutney.',
    calories: 140,
  },
  {
    id: 'healthy-yogurt-parfait',
    name: 'Greek Yogurt Berry Parfait',
    restaurantId: 'sweet-treats',
    restaurantName: 'Sweet Treats & Cake Shop',
    price: 149,
    rating: 4.7,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&auto=format&fit=crop&q=60',
    tag: 'Immune Guard 🍓',
    benefit: 'Probiotics Rich • Fiber Packed',
    description: 'Creamy high-protein Greek yogurt layered with organic wild berries, wildflower honey, and gluten-free granola.',
    calories: 160,
  }
];

interface HealthyFoodProps {
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onSelectProduct?: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  onShowToast?: (msg: string) => void;
}

const HealthyFood = React.memo(function HealthyFood({ onAddToCart, theme, onSelectProduct, onShowToast }: HealthyFoodProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  return (
    <section className="flex flex-col gap-6" id="healthy-food">
      <div className="flex items-center justify-between">
        <div>
          <h3 className={`text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2 ${
            isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
          }`}>
            <Leaf className="w-6 h-6 text-emerald-500 fill-emerald-500 animate-pulse" />
            <span>Curated Healthy Food</span>
          </h3>
          <p className={`text-xs sm:text-sm font-medium ${
            isDark ? 'text-slate-400' : isWarm ? 'text-[#854d0e]' : 'text-slate-500'
          }`}>
            Gourmet health and fitness plates under 250 kcal to nourish your soul
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-600 text-xs font-black">
          <Activity className="w-3.5 h-3.5" />
          <span>Macro Balanced</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {HEALTHY_DISHES.map((dish) => {
          const menuItem: MenuItem = {
            id: dish.id,
            name: dish.name,
            description: dish.description,
            price: dish.price,
            category: 'Healthy',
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
                  ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/50 hover:shadow-emerald-950/10' 
                  : isWarm 
                    ? 'bg-amber-100/50 border-amber-200 text-[#451a03] hover:shadow-amber-900/5' 
                    : 'bg-white border-slate-100 hover:shadow-slate-200/50'
              }`}
            >
              {/* Image Container with Calorie & Tag overlay */}
              <div className="relative h-44 w-full overflow-hidden shrink-0">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Veg Badge */}
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs p-1 rounded-md border border-slate-100 shadow-3xs flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                </div>

                {/* Calorie Badge */}
                <div className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  <span>{dish.calories} kcal</span>
                </div>

                {/* Popularity/Benefit Banner Tag */}
                <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-lg tracking-wide uppercase shadow-2xs">
                  {dish.tag}
                </span>

                {/* Benefit Tag overlay */}
                <span className="absolute bottom-3 right-3 bg-emerald-500/90 text-white text-[9px] font-bold px-2 py-1 rounded-lg">
                  {dish.benefit}
                </span>
              </div>

              {/* Content info */}
              <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                <div className="flex flex-col gap-1">
                  {/* Restaurant origin */}
                  <span className={`text-[10px] font-mono font-bold tracking-wider uppercase ${
                    isDark ? 'text-emerald-400' : 'text-emerald-600'
                  }`}>
                    {dish.restaurantName}
                  </span>

                  <h4 className={`text-sm sm:text-base font-black leading-snug group-hover:text-emerald-500 transition-colors line-clamp-1 ${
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
                      className="p-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-90 text-white rounded-lg transition-all shadow-xs shadow-emerald-500/20 cursor-pointer flex items-center justify-center group/btn"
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
});

export default HealthyFood;
