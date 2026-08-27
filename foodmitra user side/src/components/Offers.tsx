import React from 'react';
import { Gift, Percent, Copy, Check, Info } from 'lucide-react';

interface Offer {
  code: string;
  title: string;
  subtitle: string;
  description: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

const OFFERS: Offer[] = [
  {
    code: 'FOOD50',
    title: '50% OFF',
    subtitle: 'On All Orders',
    description: 'Get flat 50% discount up to ₹150 on your favorite comfort meals.',
    bgClass: 'bg-orange-50/55',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-100',
  },
  {
    code: 'FREE',
    title: 'FREE DELIVERY',
    subtitle: 'Above ₹199',
    description: 'No shipping or delivery fee applied on orders above ₹199 in Nagpur bounds.',
    bgClass: 'bg-emerald-50/55',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-100',
  },
  {
    code: 'FLAT100',
    title: '₹100 OFF',
    subtitle: 'Above ₹399',
    description: 'Flat ₹100 discount applied directly for family-size orders above ₹399.',
    bgClass: 'bg-sky-50/55',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-100',
  },
  {
    code: 'BOGO',
    title: 'BUY 1 GET 1',
    subtitle: 'Selected Desserts',
    description: 'Order any continental dessert and get another sweet item completely free.',
    bgClass: 'bg-purple-50/55',
    textClass: 'text-purple-700',
    borderClass: 'border-purple-100',
  },
];

interface OffersProps {
  onApplyPromo: (code: string) => void;
  activePromo: string;
}

export default function Offers({ onApplyPromo, activePromo }: OffersProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
          Best Offers For You
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">Use these codes at checkout to get special mood-boosting discounts</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {OFFERS.map((offer) => {
          const isApplied = activePromo === offer.code;
          
          return (
            <div
              key={offer.code}
              className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-xs relative overflow-hidden group ${
                isApplied
                  ? 'border-orange-500 bg-orange-50/20 ring-2 ring-orange-500/10'
                  : `${offer.bgClass} ${offer.borderClass}`
              }`}
            >
              {/* Promo graphics decoration */}
              <div className="absolute right-0 top-0 translate-x-1/3 -translate-y-1/3 w-16 h-16 rounded-full bg-white/20 pointer-events-none" />

              <div>
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider bg-white/80 px-2 py-0.5 rounded-md border inline-block ${offer.textClass}`}>
                  ACTIVE PROMO
                </span>
                
                <h4 className="text-2xl font-black tracking-tight mt-2 text-slate-800 leading-none">
                  {offer.title}
                </h4>
                <p className="text-sm font-bold text-slate-700 mt-1">{offer.subtitle}</p>
                <p className="text-xs text-slate-500 mt-2 font-medium leading-relaxed">
                  {offer.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/50 flex items-center justify-between gap-2">
                <div className="font-mono text-xs font-black text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg select-all">
                  {offer.code}
                </div>
                
                <button
                  onClick={() => onApplyPromo(offer.code)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                    isApplied
                      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
                      <span>Apply</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
