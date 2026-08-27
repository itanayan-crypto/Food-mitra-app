import React, { useState } from "react";
import { useCategories, useCreateCategory, useCategoryAnalytics } from "../api/hooks";
import { Plus, X, Tag, AlertCircle, TrendingUp } from "lucide-react";
export default function CategoriesView({
  restaurantId
}) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const {
    data: categories,
    isLoading,
    refetch
  } = useCategories(restaurantId);
  const {
    data: analyticsData
  } = useCategoryAnalytics(restaurantId);
  const createMutation = useCreateCategory();
  const handleSubmit = e => {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim()) return;
    createMutation.mutate({
      restaurantId,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description
    }, {
      onSuccess: res => {
        if (res.success) {
          setIsAddModalOpen(false);
          setName("");
          setDescription("");
          refetch();
        } else {
          setErrorMsg(res.message || "Failed to create category");
        }
      },
      onError: err => {
        setErrorMsg(err.response?.data?.message || "An error occurred");
      }
    });
  };
  const formatINR = value => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Menu Categories</h1>
          <p className="text-xs text-neutral-400">Classify your kitchen offerings, and review custom category sales breakdowns.</p>
        </div>
        <button onClick={() => setIsAddModalOpen(true)} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg shadow-emerald-950/40 transition-all">
          <Plus className="w-4 h-4" />
          <span>Create Category</span>
        </button>
      </div>

      {/* Grid of Categories & Analytics split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Categories List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-white">Active Categories</h3>
          {isLoading ? <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div> : categories && categories.length > 0 ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map(cat => {
            // Find total product count from analytics mapping or default
            const anal = analyticsData?.find(a => a.id === cat.id);
            const count = anal?.productCount ?? cat.products?.length ?? 0;
            const revenue = anal?.revenue ?? 0;
            return <div key={cat.id} className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex flex-col justify-between hover:border-neutral-700 transition-colors">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
                          <Tag className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] bg-neutral-950 text-neutral-400 border border-neutral-800 px-2 py-1 rounded-full font-mono">
                          {count} Products
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-2">{cat.name}</h4>
                      <p className="text-[11px] text-neutral-400 leading-relaxed line-clamp-2">
                        {cat.description || "No classification guidelines set."}
                      </p>
                    </div>

                    {revenue > 0 && <div className="mt-4 pt-3 border-t border-neutral-800/60 flex justify-between items-center text-[10px]">
                        <span className="text-neutral-500 font-mono">Total Sales</span>
                        <span className="font-bold text-emerald-400">{formatINR(revenue)}</span>
                      </div>}
                  </div>;
          })}
            </div> : <p className="text-xs text-neutral-500">No categories created yet.</p>}
        </div>

        {/* Right Side: Performance Analytics Summary */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white">Performance Metrics</h3>
          <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
              <span className="font-bold text-xs uppercase tracking-wider">Top Selling Classifications</span>
            </div>
            
            <div className="space-y-4">
              {analyticsData && analyticsData.length > 0 ? analyticsData.map((item, idx) => <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">{item.name}</span>
                      <span className="font-bold text-neutral-300">{formatINR(item.revenue || 0)}</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-neutral-950 rounded-full overflow-hidden border border-neutral-800">
                      <div className="bg-emerald-500 h-full rounded-full" style={{
                  width: `${Math.min(100, (item.revenue || 0) / 10000 * 100)}%`
                }}></div>
                    </div>
                  </div>) : <p className="text-xs text-neutral-500 leading-relaxed">
                  Analytics map will populate automatically as customer payments are confirmed.
                </p>}
            </div>
          </div>
        </div>
      </div>

      {/* Add Category Modal */}
      {isAddModalOpen && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl text-xs text-neutral-200">
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <span className="font-bold text-white text-sm">Add New Food Category</span>
              <button onClick={() => setIsAddModalOpen(false)} className="text-neutral-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && <div className="p-2.5 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Category Title</label>
                <input type="text" required placeholder="e.g. South Indian Dosa" value={name} onChange={e => setName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Description Guidelines</label>
                <textarea rows={4} placeholder="Summarize what kind of dishes are placed here..." value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-neutral-200 focus:outline-none transition-colors resize-none" />
              </div>

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                Create Category
              </button>
            </form>
          </div>
        </div>}
    </div>;
}