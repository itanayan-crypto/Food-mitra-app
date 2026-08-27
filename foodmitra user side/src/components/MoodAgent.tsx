import React from 'react';
import { Sparkles, Send, Flame, Heart, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { MoodResult, MoodRecommendation } from '../types';

interface MoodAgentProps {
  feelingInput: string;
  onFeelingInputChange: (val: string) => void;
  dietPreference: string;
  onDietPreferenceChange: (val: string) => void;
  maxCalories: string;
  onMaxCaloriesChange: (val: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  moodResult: MoodResult | null;
  onAddRecommendedToCart: (rec: MoodRecommendation) => void;
  onSelectRestaurant: (restaurantId: string) => void;
}

const PRESETS = [
  { emoji: '😨', label: 'Stressed / Need Comfort', text: 'Stressed and need comforting warm rich food' },
  { emoji: '😫', label: 'Exhausted / Low Energy', text: 'Tired and exhausted, low energy, need a quick energy boost' },
  { emoji: '🌶️', label: 'Spicy & Adventurous', text: 'Bored, craving something extremely spicy and adventurous' },
  { emoji: '🥗', label: 'Healthy & Clean Focus', text: 'Feeling clean, focused, wanting a fresh organic meal' },
  { emoji: '💪', label: 'Post-Workout Fuel', text: 'Just finished a heavy workout, need high-protein fuel' },
  { emoji: '🧁', label: 'Sweet Tooth Craving', text: 'Having a massive sweet tooth craving for sweet pastries or chocolate' },
];

const DIETS = ['Any Diet', 'Veg', 'Vegan', 'Gluten Free', 'Keto', 'Halal'];

export default function MoodAgent({
  feelingInput,
  onFeelingInputChange,
  dietPreference,
  onDietPreferenceChange,
  maxCalories,
  onMaxCaloriesChange,
  onGenerate,
  isGenerating,
  moodResult,
  onAddRecommendedToCart,
  onSelectRestaurant,
}: MoodAgentProps) {
  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl border border-slate-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Side: Controller Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-md">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  AI Mood Culinary Agent
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5 font-medium leading-relaxed">
                Powered by Google Gemini 3.5 Flash — Recommended dishes matching your emotional state
              </p>
            </div>
            
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0">
              • LIVE GEMINI SDK
            </div>
          </div>

          {/* Prompt input box */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              How are you feeling? / What are you craving?
            </label>
            <div className="relative">
              <textarea
                placeholder="e.g., Tired after a long run, craving spicy hot noodles with chai..."
                rows={3}
                value={feelingInput}
                onChange={(e) => onFeelingInputChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 pr-14 text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all text-slate-200 placeholder-slate-500 resize-none leading-relaxed"
              />
              <button
                onClick={() => onGenerate()}
                disabled={isGenerating || !feelingInput.trim()}
                className="absolute right-3.5 bottom-3.5 w-10 h-10 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Presets */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Or Choose a Preset Mood & Feeling
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => onFeelingInputChange(preset.text)}
                  className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-950/60 hover:bg-slate-950 hover:border-orange-500/50 border border-slate-800/80 rounded-xl text-xs font-semibold text-slate-300 hover:text-white text-left transition-all cursor-pointer"
                >
                  <span className="text-base shrink-0">{preset.emoji}</span>
                  <span className="truncate">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Optional parameters row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Diet preference */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                Diet Preference
              </label>
              <select
                value={dietPreference}
                onChange={(e) => onDietPreferenceChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-300 font-semibold p-2.5 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500/40"
              >
                {DIETS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Calories */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                Max Calories (Optional)
              </label>
              <input
                type="number"
                placeholder="e.g., 500"
                value={maxCalories}
                onChange={(e) => onMaxCaloriesChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-300 font-semibold p-2.5 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500/40 placeholder-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Mood Plate Output */}
        <div className="lg:col-span-5 bg-slate-950/50 border border-slate-850 rounded-2xl p-6 h-full flex flex-col justify-center min-h-[350px] relative overflow-hidden">
          
          {isGenerating && (
            <div className="flex flex-col items-center justify-center text-center gap-4 py-8">
              {/* Steaming cooking animation */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 border-t-orange-500 animate-spin" />
                <Sparkles className="w-8 h-8 text-orange-400 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">Preparing your Mood Plate...</p>
                <p className="text-xs text-slate-500 mt-1 font-medium font-mono">Consulting Gemini 3.5 Flash</p>
              </div>
              <div className="text-[11px] text-orange-400 bg-orange-400/10 px-3 py-1 rounded-md font-medium mt-1 animate-pulse">
                Slicing veggies & infusing secret spices...
              </div>
            </div>
          )}

          {!isGenerating && !moodResult && (
            <div className="flex flex-col items-center justify-center text-center py-8">
              {/* SVG Steaming Bowl Illustration matching mock */}
              <div className="w-24 h-24 mb-4 text-orange-500/70">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-current" strokeWidth="2.5" strokeLinecap="round">
                  {/* Steam lines */}
                  <path d="M40 30 Q45 20 40 10" className="animate-pulse delay-75" />
                  <path d="M50 30 Q55 15 50 5" className="animate-pulse" />
                  <path d="M60 30 Q65 20 60 10" className="animate-pulse delay-150" />
                  {/* Bowl */}
                  <path d="M20 50 L80 50 C80 75 20 75 20 50 Z" fill="none" strokeWidth="3" />
                  <line x1="15" y1="50" x2="85" y2="50" strokeWidth="3" />
                  <path d="M35 70 L40 76 L60 76 L65 70" />
                </svg>
              </div>
              <h4 className="text-base font-bold text-slate-200">Your Mood plate is empty!</h4>
              <p className="text-xs text-slate-500 max-w-xs mt-1.5 leading-relaxed font-medium">
                Describe your current state or click a fast preset above to trigger the Google Gemini AI recommendation engine.
              </p>
            </div>
          )}

          {!isGenerating && moodResult && (
            <div className="flex flex-col h-full gap-5">
              {/* Empathetic AI commentary */}
              <div className="bg-orange-500/10 border-l-4 border-orange-500 p-3.5 rounded-r-xl">
                <span className="text-[10px] font-mono font-bold tracking-wider text-orange-400 uppercase flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Gemini Mood Analysis
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  "{moodResult.textDescription}"
                </p>
              </div>

              {/* Recommendations list */}
              <div className="flex flex-col gap-3.5 max-h-[360px] overflow-y-auto pr-1">
                {moodResult.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="bg-slate-950 border border-slate-850 p-4 rounded-xl hover:border-slate-700 transition-all group flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h5 className="text-sm font-bold text-white leading-snug">
                            {rec.dishName}
                          </h5>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-sm font-bold uppercase ${
                            rec.dietType.toLowerCase().includes('veg') && !rec.dietType.toLowerCase().includes('non')
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}>
                            {rec.dietType}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-1">
                          {rec.description}
                        </p>
                      </div>
                      
                      <div className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-1 rounded-lg text-right shrink-0">
                        <span className="text-xs font-extrabold font-mono">{rec.moodMatchScore}%</span>
                        <p className="text-[8px] font-mono leading-none text-slate-500 mt-0.5">MATCH</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-900/60 text-[11px] text-slate-500 font-mono">
                      <div className="flex items-center gap-3">
                        <span>🔥 {rec.calories} kcal</span>
                        <span>•</span>
                        <span>⏱️ {rec.prepTime} min</span>
                      </div>
                      
                      {/* Action Button: Directly order / Add to Cart */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectRestaurant(rec.restaurantId)}
                          className="text-slate-400 hover:text-white underline font-semibold flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>{rec.restaurantName}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => onAddRecommendedToCart(rec)}
                          className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>₹{rec.price}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
