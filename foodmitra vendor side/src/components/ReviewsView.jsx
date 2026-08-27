import React, { useState } from "react";
import { useReviews, useReviewSummary, useReplyToReview } from "../api/hooks";
import { Star, MessageSquare, CornerDownRight, Send } from "lucide-react";
export default function ReviewsView({
  restaurantId
}) {
  const [replyText, setReplyText] = useState("");
  const [activeReplyId, setActiveReplyId] = useState(null);
  const {
    data: reviews,
    isLoading,
    refetch
  } = useReviews(restaurantId);
  const {
    data: summary
  } = useReviewSummary(restaurantId);
  const replyMutation = useReplyToReview();
  const handleReplySubmit = reviewId => {
    if (!replyText.trim()) return;
    replyMutation.mutate({
      id: reviewId,
      reply: replyText.trim()
    }, {
      onSuccess: () => {
        setReplyText("");
        setActiveReplyId(null);
        refetch();
      }
    });
  };
  const renderStars = rating => {
    return <div className="flex space-x-0.5">
      {[1, 2, 3, 4, 5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s <= rating ? "text-amber-400 fill-amber-400" : "text-neutral-700 fill-none"}`} />)}
    </div>;
  };
  return <div className="space-y-6">
    {/* Header */}
    <div>
      <h1 className="text-2xl font-bold text-white tracking-tight">Reviews & Ratings</h1>
      <p className="text-xs text-neutral-400">Review real-time feedback, and maintain client loyalty by replying directly.</p>
    </div>

    {/* Ratings Metrics Split */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Metric 1: Average */}
      <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl flex flex-col justify-between">
        <span className="text-xs text-neutral-500 uppercase font-semibold tracking-wider">Average Rating</span>
        <div className="my-4 flex items-baseline space-x-2">
          <h2 className="text-4xl font-extrabold text-white">
            {summary?.totalReviews ? Number(summary.averageRating).toFixed(1) : "—"}
          </h2>
          <span className="text-neutral-500">/ 5.0</span>
        </div>
        {renderStars(summary?.totalReviews ? Math.round(summary.averageRating) : 0)}
        <p className="text-[10px] text-neutral-500 mt-3">
          Based on {summary?.totalReviews || 0} customer reviews
        </p>
      </div>

      {/* Metric 2: Star Distribution */}
      <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl md:col-span-2 space-y-3 flex flex-col justify-center">
        <span className="text-xs text-neutral-500 uppercase font-semibold tracking-wider">Star Distribution</span>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((starValue) => {
            const entry = summary?.distribution?.find((d) => d.star === starValue);
            const count = entry?.count || 0;
            const total = summary?.totalReviews || 0;
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={starValue} className="flex items-center space-x-3 text-xs">
                <span className="w-8 text-neutral-400 font-mono font-bold text-right">{starValue} ★</span>
                <div className="flex-1 h-2 bg-neutral-950 border border-neutral-800/80 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${percent}%` }}></div>
                </div>
                <span className="w-8 text-neutral-500 font-mono text-right">{percent}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>

    {/* Reviews Stream */}
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white">Review Logs</h3>
      {isLoading ? <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div> : reviews && reviews.length > 0 ? <div className="space-y-4">
        {reviews.map(r => <div key={r.id} className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-center font-bold text-emerald-400">
               {r.customerName ? r.customerName[0].toUpperCase() : "C"}

              </div>
              <div>
               <p className="text-xs font-bold text-white">{r.customerName}</p>
                <p className="text-[10px] text-neutral-500">
                  {new Date(r.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </div>
            {renderStars(r.rating)}
          </div>

          {/* Comment */}
          <p className="text-neutral-300 text-xs leading-relaxed font-medium pl-1">
            "{r.comment || "Left rating without writing reviews."}"
          </p>

          {/* Replied indicator or reply triggers */}
          {r.replies && r.replies.length > 0 ? r.replies.map((reply, repIdx) => <div key={repIdx} className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800/60 flex items-start space-x-2.5 text-xs">
            <CornerDownRight className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
                <span>Your Response</span>
                <span className="text-neutral-600 font-normal">
                  • {new Date(reply.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
              <p className="text-neutral-400 italic">"{reply.reply}"</p>
            </div>
          </div>) : <div className="pl-1">
            {activeReplyId === r.id ? <div className="space-y-2 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
              <textarea rows={2} placeholder="Write your polite customer appreciation response..." value={replyText} onChange={e => setReplyText(e.target.value)} className="w-full bg-neutral-950 border-none focus:ring-0 text-xs placeholder-neutral-600 text-neutral-200 resize-none" />
              <div className="flex justify-end space-x-2 border-t border-neutral-800/60 pt-2">
                <button onClick={() => {
                  setActiveReplyId(null);
                  setReplyText("");
                }} className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:text-white rounded-lg text-[10px] transition-colors">
                  Cancel
                </button>
                <button onClick={() => handleReplySubmit(r.id)} disabled={replyMutation.isPending || !replyText.trim()} className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-[10px] font-bold transition-all shadow-md">
                  <Send className="w-3 h-3" />
                  <span>Send Reply</span>
                </button>
              </div>
            </div> : <button onClick={() => {
              setActiveReplyId(r.id);
              setReplyText("");
            }} className="flex items-center space-x-1.5 text-[11px] font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Reply to customer</span>
            </button>}
          </div>}
        </div>)}
      </div> : <p className="text-xs text-neutral-500 bg-neutral-900 border border-neutral-800 p-8 rounded-2xl text-center">
        No customer reviews have been logged in the platform yet.
      </p>}
    </div>
  </div>;
}