import React from "react";
import { Sparkles, TrendingUp } from "lucide-react";
import { aiRecommendations } from "../data/vendorFeatureData";
export default function AIRecommendationsPage() {
  return <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">AI Recommendations</h1>
          <p className="text-xs text-slate-400">Smart, data-driven suggestions to help grow your store.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {aiRecommendations.map((rec, idx) => <div key={idx} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-800 leading-snug">{rec.title}</h3>
              <span className="shrink-0 flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-full text-[10px] font-bold">
                <TrendingUp className="w-3 h-3" />
                {rec.impact}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{rec.detail}</p>
          </div>)}
      </div>
    </div>;
}