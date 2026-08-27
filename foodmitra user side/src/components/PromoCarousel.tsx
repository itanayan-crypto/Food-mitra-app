import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, ShieldAlert } from 'lucide-react';

interface PromoCarouselProps {
  onPromoClick: (feeling: string) => void;
}

const SLIDES = [
  {
    id: 1,
    title: 'Healthy Bowl',
    subtitle: 'Healthy • Fresh • Organic',
    description: 'Nourish your body and mind with clean food bowls designed to restore vitality.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&auto=format&fit=crop&q=70',
    tagline: 'Delicious Super Food',
    buttonText: 'Order Healthy Now',
    feelingPreset: 'healthy clean focus and feeling light',
    phone: '323-517-4946',
  },
  {
    id: 2,
    title: 'Mega Feast Day',
    subtitle: 'Up to 60% OFF • Real Flavors',
    description: 'Indulge in rich, aromatic Biryanis and buttery tandoor bread fit for royalty.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&auto=format&fit=crop&q=70',
    tagline: 'Royal Indian Mughlai',
    buttonText: 'Satisfy Craving',
    feelingPreset: 'stressed and need comforting warm rich food',
    phone: '323-517-4946',
  },
  {
    id: 3,
    title: 'Late Night Spices',
    subtitle: 'Spicy • Fast • 10 Mins Delivery',
    description: 'Fiery pepperoni pizza and loaded cheese burgers delivered directly to your door.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=70',
    tagline: '10 Mins Instant Delivery',
    buttonText: 'Bring the Fire',
    feelingPreset: 'bored, spicy and adventurous craving noodles or pizza',
    phone: '323-517-4946',
  },
];

export default function PromoCarousel({ onPromoClick }: PromoCarouselProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % SLIDES.length);
  const prev = () => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <div className="relative w-full h-[280px] sm:h-[350px] md:h-[420px] rounded-3xl overflow-hidden shadow-lg group">
      {/* Slides */}
      <div className="w-full h-full relative">
        {SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Dark/color gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-r from-slate-900/90 via-slate-900/60 to-transparent z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            
            {/* Content overlay */}
            <div className="absolute inset-x-0 bottom-0 top-0 flex flex-col justify-center px-6 sm:px-12 md:px-20 z-20 text-white">
              <span className="text-orange-500 font-bold uppercase tracking-wider text-xs sm:text-sm mb-2 sm:mb-3">
                {slide.tagline}
              </span>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-xl leading-none">
                {slide.title}
              </h2>
              <p className="text-lg sm:text-2xl text-orange-200 font-semibold mt-2">
                {slide.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mt-2.5 hidden sm:block font-light leading-relaxed">
                {slide.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 mt-5 sm:mt-7">
                <button
                  onClick={() => onPromoClick(slide.feelingPreset)}
                  className="px-6 py-2.5 sm:py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2 cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-800/60 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-700/50">
                  <span>Call to Order:</span>
                  <span className="text-orange-400 font-bold">{slide.phone}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 sm:w-12 h-10 sm:h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer border border-white/10"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 sm:w-12 h-10 sm:h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer border border-white/10"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === current ? 'w-6 bg-orange-500' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
