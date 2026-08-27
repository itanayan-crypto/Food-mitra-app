import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Sparkles,
  Send,
  X,
  ArrowRight,
  Lightbulb,
  ChefHat,
} from "lucide-react";

interface ConsolidatedSearchProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onGenerateMoodPlate: (feeling: string) => void;
  isGenerating: boolean;
  theme: "light" | "dark" | "warm";
  onShowToast?: (msg: string) => void;
}

const MOOD_SUGGESTIONS = [
  {
    emoji: "😫",
    text: "tired and want something sweet",
    short: "Tired & Sweet",
  },
  {
    emoji: "🌶️",
    text: "craving something extremely spicy",
    short: "Spicy Saoji",
  },
  { emoji: "💪", text: "heavy workout, high protein", short: "High Protein" },
  {
    emoji: "🥗",
    text: "feeling light, fresh organic meal",
    short: "Healthy & Light",
  },
  {
    emoji: "😨",
    text: "stressed and need hot comfort food",
    short: "Stressed Comfort",
  },
];

export default function ConsolidatedSearch({
  searchQuery,
  onSearchChange,
  onGenerateMoodPlate,
  isGenerating,
  theme,
  onShowToast,
}: ConsolidatedSearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";
  const isWarm = theme === "warm";

  // Handle outside clicks to close suggestion dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Only mood language should trigger Gemini; normal multi-word dish searches
  // must remain local and filter the restaurant list in real time.
  const isLikelyMoodQuery = (query: string): boolean => {
    if (!query || typeof query !== "string") return false;
    if (query.trim().length < 6) return false;
    const moodWords = [
      "tired",
      "stressed",
      "sad",
      "happy",
      "exhausted",
      "protein",
      "sweet",
      "spicy",
      "hot",
      "crave",
      "comfort",
      "workout",
      "diet",
      "veg",
      "light",
      "heavy",
      "bored",
      "energy",
      "feeling",
    ];
    const lower = query.toLowerCase();
    const hasWord = moodWords.some((w) => lower.includes(w));
    return hasWord;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    if (isLikelyMoodQuery(searchQuery)) {
      // Trigger Gemini AI
      onGenerateMoodPlate(searchQuery);
      setIsFocused(false);
      // Smooth scroll to mood agent output
      const el = document.getElementById("mood-culinary-panel");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      // Regular dish search toast
      onShowToast?.(`Filtering partner menus for "${searchQuery}"!`);
      setIsFocused(false);
    }
  };

  const handleSelectPreset = (text: string) => {
    onSearchChange(text);
    onGenerateMoodPlate(text);
    setIsFocused(false);
    onShowToast?.(`Querying Mitra AI for: "${text}" 🍳`);
    const el = document.getElementById("mood-culinary-panel");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      ref={containerRef}
      className="w-full relative z-30"
      id="global-consolidated-search"
    >
      <form
        onSubmit={handleSearchSubmit}
        className={`relative flex items-center p-1.5 rounded-2xl border transition-all shadow-md ${
          isFocused
            ? "ring-4 ring-orange-500/20 border-orange-500 scale-[1.005]"
            : isDark
              ? "bg-slate-900 border-slate-800"
              : isWarm
                ? "bg-amber-50/50 border-amber-200/80"
                : "bg-white border-slate-200"
        }`}
      >
        {/* Left Search Icon */}
        <div className="pl-3.5 pr-2 text-slate-400">
          <Search className="w-5 h-5" />
        </div>

        {/* Input field */}
        <input
          type="text"
          placeholder="Type dish e.g. 'biryani' to filter, or how you feel e.g. 'tired & want sweet' for AI recommendations..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className={`flex-1 bg-transparent py-3 px-1 text-sm sm:text-base focus:outline-hidden ${
            isDark
              ? "text-white placeholder-slate-500"
              : isWarm
                ? "text-[#451a03] placeholder-amber-800/40"
                : "text-slate-800 placeholder-slate-400"
          }`}
        />

        {/* Clear Button */}
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              onShowToast?.("Search cleared.");
            }}
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer transition-colors mr-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Dynamic Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {searchQuery && isLikelyMoodQuery(searchQuery) ? (
            <button
              type="submit"
              disabled={isGenerating}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5 animate-pulse"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? "Analyzing..." : "Ask AI"}</span>
            </button>
          ) : (
            <button
              type="submit"
              className={`text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
                isDark
                  ? "bg-slate-800 hover:bg-slate-750 text-slate-200"
                  : isWarm
                    ? "bg-amber-100 hover:bg-amber-200 text-[#451a03]"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              Search
            </button>
          )}
        </div>
      </form>

      {/* Suggestion Dropdown panel */}
      {isFocused && (
        <div
          className={`absolute left-0 right-0 mt-2.5 rounded-2xl border p-4 shadow-xl z-50 animate-slide-down ${
            isDark
              ? "bg-slate-900 border-slate-800 text-white shadow-black/60"
              : isWarm
                ? "bg-white border-amber-100 text-[#451a03] shadow-amber-900/10"
                : "bg-white border-slate-150 text-slate-800 shadow-slate-200/80"
          }`}
        >
          {/* Section 1: Dynamic AI Helper prompt */}
          {searchQuery ? (
            <div className="mb-4">
              {isLikelyMoodQuery(searchQuery) ? (
                <div
                  onClick={() => handleSelectPreset(searchQuery)}
                  className="p-3 bg-orange-500/10 border border-orange-500/20 hover:bg-orange-500/15 rounded-xl flex items-start gap-3 cursor-pointer transition-all group"
                >
                  <Sparkles className="w-5 h-5 text-orange-500 shrink-0 mt-0.5 animate-bounce" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-orange-600 flex items-center gap-1.5">
                      AI Mood Sentiment Detected!
                    </p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      Query Google Gemini AI to analyze:{" "}
                      <span className="font-bold text-slate-800 dark:text-white group-hover:underline">
                        "{searchQuery}"
                      </span>
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-orange-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ) : (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-800 rounded-xl flex items-start gap-3 text-slate-500 dark:text-slate-400">
                  <ChefHat className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Instant Menu Filter Active
                    </p>
                    <p className="text-[11px] font-medium mt-0.5">
                      Filtering Nagpur partner kitchens and menus below matching{" "}
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        "{searchQuery}"
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* Section 2: Preset Mood Prompts */}
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span
                className={`text-[10.5px] font-mono font-black tracking-wider uppercase ${isDark ? "text-slate-500" : "text-slate-400"}`}
              >
                Or Ask Mitra AI using active preset feeling:
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {MOOD_SUGGESTIONS.map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => handleSelectPreset(preset.text)}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all hover:scale-102 active:scale-98 cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-slate-850 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-orange-500/30 hover:text-white"
                      : isWarm
                        ? "bg-[#fffdf9] border-amber-100 text-amber-900 hover:bg-amber-50/80 hover:border-amber-300"
                        : "bg-slate-50 border-slate-150 text-slate-600 hover:bg-slate-100 hover:border-slate-200 hover:text-slate-800"
                  }`}
                >
                  <span className="text-sm shrink-0">{preset.emoji}</span>
                  <span>{preset.short}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
