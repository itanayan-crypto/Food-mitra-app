import React, { useState } from 'react';
import { ShoppingBag, Star, Clock, Heart, ArrowLeft, Plus, Minus, ShieldCheck, Flame, Utensils, Sparkles, Check } from 'lucide-react';
import { MenuItem } from '../types';

interface ProductDetailProps {
  product: { item: MenuItem; restaurantId: string; restaurantName: string };
  onClose: () => void;
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onOrderAndSpinWheel?: (configuredItem: MenuItem, restaurantId: string, restaurantName: string, quantity: number) => void;
}

export default function ProductDetail({ product, onClose, onAddToCart, theme, onOrderAndSpinWheel }: ProductDetailProps) {
  const { item, restaurantId, restaurantName } = product;
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<'regular' | 'large'>('regular');
  const [selectedSpiciness, setSelectedSpiciness] = useState<'mild' | 'medium' | 'extra'>('medium');
  const [addonItems, setAddonItems] = useState<{ id: string; name: string; price: number; selected: boolean }[]>([
    { id: 'extra-cheese', name: 'Premium Melting Cheese', price: 40, selected: false },
    { id: 'gourmet-sauce', name: 'Nagpur Tarri Masala Dip', price: 20, selected: false },
    { id: 'crispy-veg', name: 'Fresh Crispy Veggies Stir Fry', price: 30, selected: false },
  ]);

  const [activeTab, setActiveTab] = useState<'ingredients' | 'nutrition' | 'reviews'>('ingredients');

  const containerBg = isDark
    ? 'bg-slate-950 text-white'
    : isWarm
      ? 'bg-[#fcf8f2] text-[#451a03]'
      : 'bg-slate-50 text-slate-800';

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800'
    : isWarm
      ? 'bg-white border-amber-100/80'
      : 'bg-white border-slate-200/60';

  const textMuted = isDark
    ? 'text-slate-400'
    : isWarm
      ? 'text-amber-900/60'
      : 'text-slate-500';

  const sizePriceMultiplier = selectedSize === 'large' ? 1.25 : 1.0;
  const addonsTotal = addonItems
    .filter((a) => a.selected)
    .reduce((sum, a) => sum + a.price, 0);
  
  const unitPrice = Math.round(item.price * sizePriceMultiplier + addonsTotal);
  const totalPrice = unitPrice * quantity;

  const handleToggleAddon = (id: string) => {
    setAddonItems((prev) =>
      prev.map((a) => (a.id === id ? { ...a, selected: !a.selected } : a))
    );
  };

  const handleAddToBasket = () => {
    // Generate a configured menu item with customizable attributes if needed,
    // but follow standard item signature
    const configuredItem = {
      ...item,
      price: unitPrice,
      name: `${item.name} (${selectedSize === 'large' ? 'Large' : 'Regular'}${selectedSpiciness !== 'medium' ? `, ${selectedSpiciness} spice` : ''})`,
    };
    // Add multiple quantities
    for (let i = 0; i < quantity; i++) {
      onAddToCart(configuredItem, restaurantId, restaurantName);
    }
    onClose();
  };

  return (
    <div className={`min-h-screen pb-20 ${containerBg} transition-colors duration-300`}>
      {/* Upper Navigation Bar */}
      <div className={`sticky top-0 z-40 backdrop-blur-md border-b flex items-center justify-between px-4 sm:px-8 py-4 ${
        isDark ? 'bg-slate-950/80 border-slate-900' : isWarm ? 'bg-[#fcf8f2]/80 border-amber-100/50' : 'bg-white/80 border-slate-100'
      }`}>
        <button
          onClick={onClose}
          className={`flex items-center gap-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all hover:scale-102 ${
            isDark ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-orange-500'
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-orange-500" />
          <span>Back to Nagpur culinary menu</span>
        </button>

        <span className="text-[10px] font-mono font-black uppercase text-orange-500 tracking-widest bg-orange-500/5 px-2.5 py-1 rounded-full border border-orange-500/10">
          Chef Special Selection
        </span>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-6 sm:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column Left: High Res Imagery & Storytelling Cards */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Main Display Frame */}
            <div className={`relative rounded-3xl overflow-hidden border-2 shadow-xl ${cardBg} aspect-video sm:aspect-4/3`}>
              <img
                src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80'}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              
              {/* Floating Veg/Non-Veg Badge */}
              <div className="absolute bottom-6 left-6 flex items-center gap-3">
                <span className={`w-5 h-5 border-2 rounded-md flex items-center justify-center p-0.5 ${
                  item.isVeg ? 'border-emerald-500 bg-white' : 'border-rose-500 bg-white'
                }`}>
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                  }`} />
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-white bg-black/40 px-3 py-1 rounded-lg backdrop-blur-xs">
                  {item.isVeg ? 'Vegetarian Organic' : 'Premium Non-Veg'}
                </span>
              </div>
            </div>

            {/* Sub Tabs: Ingredients, Nutrition, Reviews */}
            <div className={`border rounded-3xl p-6 ${cardBg}`}>
              <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-xs font-bold uppercase tracking-widest pb-3">
                <button
                  onClick={() => setActiveTab('ingredients')}
                  className={`pb-1 cursor-pointer transition-all border-b-2 ${
                    activeTab === 'ingredients'
                      ? 'border-orange-500 text-orange-500 font-black'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Gourmet Ingredients
                </button>
                <button
                  onClick={() => setActiveTab('nutrition')}
                  className={`pb-1 cursor-pointer transition-all border-b-2 ${
                    activeTab === 'nutrition'
                      ? 'border-orange-500 text-orange-500 font-black'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Nutrients & Energy
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-1 cursor-pointer transition-all border-b-2 ${
                    activeTab === 'reviews'
                      ? 'border-orange-500 text-orange-500 font-black'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Verified Reviews
                </button>
              </div>

              <div className="mt-6">
                {activeTab === 'ingredients' && (
                  <div className="flex flex-col gap-4 text-xs font-semibold leading-relaxed">
                    <p className={textMuted}>
                      Every ingredient is hand-picked directly from regional farms across Maharashtra to protect traditional culinary recipes and preserve maximum rich freshness:
                    </p>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                        <span>Stone-ground native spice blend</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                        <span>Cold-pressed organic seeds extract</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                        <span>Hydroponic fresh garden herbs</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                        <span>Hand-churned artisanal butter milk</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'nutrition' && (
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center gap-4 text-xs">
                      <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
                      <div>
                        <p className="font-extrabold text-sm">{item.calories || 320} Calories</p>
                        <p className={`text-[10px] font-medium ${textMuted}`}>Energy index modeled for active diets</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-3 text-center mt-2">
                      <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Protein</span>
                        <span className="text-sm font-black text-emerald-500 mt-1 block">{(item.calories ? Math.round(item.calories * 0.05) : 18)}g</span>
                      </div>
                      <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Carbs</span>
                        <span className="text-sm font-black text-orange-500 mt-1 block">{(item.calories ? Math.round(item.calories * 0.1) : 45)}g</span>
                      </div>
                      <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Fats</span>
                        <span className="text-sm font-black text-rose-500 mt-1 block">{(item.calories ? Math.round(item.calories * 0.02) : 12)}g</span>
                      </div>
                      <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Fibers</span>
                        <span className="text-sm font-black text-indigo-500 mt-1 block">6g</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-4 items-start p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                      <div className="flex flex-col items-center">
                        <span className="text-2xl font-black text-orange-500">{item.rating || 4.8}</span>
                        <div className="flex gap-0.5 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-2.5 h-2.5 text-orange-500 fill-orange-500" />
                          ))}
                        </div>
                      </div>
                      <div className="text-xs">
                        <p className="font-extrabold">Rated extremely high by local food lovers</p>
                        <p className={`mt-1 font-medium ${textMuted}`}>96% of patrons recommend this dish based on its rich traditional flavors, temperature, and premium gourmet plating!</p>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      <div className="py-3">
                        <div className="flex justify-between font-bold">
                          <span>Rajesh K. (Nagpur Local)</span>
                          <span className="text-amber-500">★★★★★</span>
                        </div>
                        <p className={`mt-1 font-medium ${textMuted}`}>Authentic, robust flavours! It felt exactly like a hand-crafted home cooked delicacy. Delivery was incredibly hot!</p>
                      </div>
                      <div className="py-3">
                        <div className="flex justify-between font-bold">
                          <span>Priya S.</span>
                          <span className="text-amber-500">★★★★★</span>
                        </div>
                        <p className={`mt-1 font-medium ${textMuted}`}>Clean ingredients, super fresh. Perfect spice blend, not overly greasy. Highly recommend ordering with the extra Tarri addon.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Column Right: Action Station & Configuration Panel */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
            <div className={`border rounded-3xl p-6 sm:p-8 flex flex-col gap-6 shadow-lg ${cardBg}`}>
              
              {/* Product Header */}
              <div>
                <span className="text-[10px] font-mono font-black text-orange-500 uppercase tracking-widest block">
                  Kitchen: {restaurantName}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1 leading-tight">
                  {item.name}
                </h1>
                
                <div className="flex items-center gap-4 mt-3 text-xs font-mono font-bold text-slate-400">
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {item.rating} Rating
                  </span>
                  <span>•</span>
                  <span>₹{item.price} base price</span>
                </div>
              </div>

              {/* Short description */}
              <p className={`text-xs sm:text-sm leading-relaxed font-semibold ${textMuted}`}>
                {item.description || 'This signature Nagpur special is prepared with cold-pressed organic seeds, local traditional herbs, and state-certified raw dairy ingredients.'}
              </p>

              {/* Configuration Step 1: Serving Portion Size */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">Step 1: Choose Portion Size</span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setSelectedSize('regular')}
                    className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      selectedSize === 'regular'
                        ? 'border-orange-500 bg-orange-500/5 text-orange-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    <span>Regular Portion</span>
                    <span className="text-[10px] font-mono font-semibold opacity-75">Standard Serving</span>
                  </button>
                  <button
                    onClick={() => setSelectedSize('large')}
                    className={`p-3.5 rounded-2xl border text-xs font-black flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      selectedSize === 'large'
                        ? 'border-orange-500 bg-orange-500/5 text-orange-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    <span>Large Portion</span>
                    <span className="text-[10px] font-mono font-semibold opacity-75">+25% Chef Special Extra</span>
                  </button>
                </div>
              </div>

              {/* Configuration Step 2: Spiciness Indicator */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">Step 2: Nagpur Spice Calibration</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['mild', 'medium', 'extra'] as const).map((spice) => (
                    <button
                      key={spice}
                      onClick={() => setSelectedSpiciness(spice)}
                      className={`py-2 px-3 rounded-xl border text-[11px] font-extrabold uppercase tracking-wide cursor-pointer transition-all ${
                        selectedSpiciness === spice
                          ? 'border-orange-500 bg-orange-500/5 text-orange-500'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                      }`}
                    >
                      {spice} Spice
                    </button>
                  ))}
                </div>
              </div>

              {/* Configuration Step 3: Gourmet Addons */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">Step 3: Enrich with Chef Addons</span>
                <div className="flex flex-col gap-2.5">
                  {addonItems.map((addon) => (
                    <div
                      key={addon.id}
                      onClick={() => handleToggleAddon(addon.id)}
                      className={`flex justify-between items-center p-3 rounded-2xl border cursor-pointer transition-all ${
                        addon.selected
                          ? 'border-orange-500 bg-orange-500/5'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          addon.selected ? 'bg-orange-500 border-orange-500 text-white' : 'border-slate-300'
                        }`}>
                          {addon.selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs font-bold">{addon.name}</span>
                      </div>
                      <span className="text-xs font-mono font-black text-orange-500">+₹{addon.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quantity Selector & Price Summary */}
              <div className="pt-6 border-t border-dashed border-slate-200 dark:border-slate-800 flex flex-col gap-5">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-widest">Unit Config Price</span>
                    <span className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{totalPrice}</span>
                  </div>

                  {/* Dark Pill Quantity Selector styled exactly like the screenshot */}
                  <div className="flex items-center bg-[#131d2c] text-slate-300 rounded-full p-2.5 px-5 gap-5 border border-[#1e293b] shadow-inner select-none">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-slate-400 hover:text-white transition-all cursor-pointer font-bold text-base hover:scale-110 active:scale-90"
                    >
                      －
                    </button>
                    <span className="text-orange-500 font-mono font-black text-sm min-w-[12px] text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="text-slate-400 hover:text-white transition-all cursor-pointer font-bold text-base hover:scale-110 active:scale-90"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                {/* State Certified clean banner styled exactly like the screenshot */}
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                  <span>State Certified Clean Kitchen • 100% Spill-proof Smart Packaging</span>
                </div>

                {/* Large Buy/Add button exactly styled like the screenshot */}
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleAddToBasket}
                    className="w-full py-4 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-orange-500/20 cursor-pointer flex items-center justify-center gap-2.5 transition-all"
                  >
                    <ShoppingBag className="w-4.5 h-4.5" />
                    <span>Add {quantity} to Basket • ₹{totalPrice}</span>
                  </button>

                  {/* Order Now (Gamified Instant Checkout) Button */}
                  <button
                    onClick={() => {
                      const configuredItem = {
                        ...item,
                        price: unitPrice,
                        name: `${item.name} (${selectedSize === 'large' ? 'Large' : 'Regular'}${selectedSpiciness !== 'medium' ? `, ${selectedSpiciness} spice` : ''})`,
                      };
                      if (onOrderAndSpinWheel) {
                        onOrderAndSpinWheel(configuredItem, restaurantId, restaurantName, quantity);
                      } else {
                        for (let i = 0; i < quantity; i++) {
                          onAddToCart(configuredItem, restaurantId, restaurantName);
                        }
                        onClose();
                      }
                    }}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-98 text-white rounded-2xl text-xs font-black shadow-md cursor-pointer flex items-center justify-center gap-2.5 transition-all border border-amber-400/20"
                  >
                    <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
                    <span>Order Now & Spin Wheel (Earn +50 Coins)</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
