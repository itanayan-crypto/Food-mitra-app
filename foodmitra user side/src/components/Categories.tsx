import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Category {
  name: string;
  image: string;
  feelingKeyword: string;
}

const CATEGORIES: Category[] = [
  {
    name: 'Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'spicy pepperoni cheesy pizza and breadsticks',
  },
  {
    name: 'Burger',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'craving a double cheeseburger with fries',
  },
  {
    name: 'Biryani',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'comforting warm chicken dum biryani with butter naan',
  },
  {
    name: 'Chinese',
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'spicy szechuan chicken momos and crispy spring rolls',
  },
  {
    name: 'South Indian',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'light crispy dosa and idli with hot samabar',
  },
  {
    name: 'Desserts',
    image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'sweet tooth craving for warm chocolate brownie',
  },
  {
    name: 'Drinks',
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'thirsty for an iced cold vanilla coffee',
  },
  {
    name: 'Healthy',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'feeling clean and wanting organic avocado toast',
  },
  {
    name: 'Snacks',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'light potato snacks, peri peri fries or appetizers',
  },
  {
    name: 'North Indian',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'rich creamy paneer butter masala and dal makhani with butter naan',
  },
  {
    name: 'Thali',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'authentic full meal thali with saoji chicken or deluxe veg options',
  },
  {
    name: 'Rolls & Wraps',
    image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=200&auto=format&fit=crop&q=60',
    feelingKeyword: 'mouth-watering double egg chicken roll and crispy masala paneer wrap',
  },
];

interface CategoriesProps {
  selectedCategory: string;
  onSelectCategory: (categoryName: string, keyword: string) => void;
}

export default function Categories({ selectedCategory, onSelectCategory }: CategoriesProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const scrollAmount = 300;
      containerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Top Categories
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">What's on your mind today?</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll('left')}
            className="w-9 h-9 border border-slate-200 hover:border-slate-300 bg-white text-slate-600 rounded-full flex items-center justify-center transition-colors active:scale-95 cursor-pointer shadow-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-9 h-9 border border-slate-200 hover:border-slate-300 bg-white text-slate-600 rounded-full flex items-center justify-center transition-colors active:scale-95 cursor-pointer shadow-xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Categories Row */}
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar scrollbar-none"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(cat.name, cat.feelingKeyword)}
              className="flex flex-col items-center group shrink-0 cursor-pointer focus:outline-hidden"
            >
              <div
                className={`w-20 sm:w-24 h-20 sm:h-24 rounded-full overflow-hidden p-1 transition-all duration-300 shadow-sm ${
                  isSelected
                    ? 'ring-4 ring-orange-500 ring-offset-2 scale-105'
                    : 'bg-white hover:scale-105 group-hover:shadow-md'
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <span
                className={`text-xs sm:text-sm font-bold mt-3 transition-colors ${
                  isSelected ? 'text-orange-600' : 'text-slate-600 group-hover:text-slate-900'
                }`}
              >
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
