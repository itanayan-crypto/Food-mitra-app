import React, { useState } from 'react';
import { Clock, CheckCircle2, Phone, MapPin, Truck, UtensilsCrossed, AlertCircle, Trash2, Star, XCircle, X, RotateCcw, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { CartItem, Order, OrderStatus } from '../types';

interface OrderTrackerProps {
  orders: Order[];
  onClearOrders: () => void;
  onCancelOrder?: (orderId: string, reason?: string) => void;
  onReorder?: (items: CartItem[]) => void;
}

const STEPS: { status: OrderStatus; label: string; desc: string; icon: any }[] = [
  { status: 'pending', label: 'Order Confirmed', desc: 'Restaurant accepted your order', icon: CheckCircle2 },
  { status: 'preparing', label: 'Preparing Food', desc: 'Chef is infusing secret spices', icon: UtensilsCrossed },
  { status: 'out_for_delivery', label: 'Out for Delivery', desc: 'Rider is speeding to your address', icon: Truck },
  { status: 'delivered', label: 'Delivered', desc: 'Enjoy your mood-healed meal!', icon: MapPin },
];

const CANCELLATION_REASONS = [
  'Ordered by mistake',
  'Delivery takes too long',
  'Selected wrong items or restaurant',
  'Need to change delivery address',
  'Other / Custom reason',
];

export default function OrderTracker({ orders, onClearOrders, onCancelOrder, onReorder }: OrderTrackerProps) {
  const [localRatings, setLocalRatings] = useState<Record<string, number>>({});
  const [localHoverRatings, setLocalHoverRatings] = useState<Record<string, number>>({});
  const [localComments, setLocalComments] = useState<Record<string, string>>({});
  const [submittingIds, setSubmittingIds] = useState<Record<string, boolean>>({});
  const [submittedFeedback, setSubmittedFeedback] = useState<Record<string, { rating: number; comment: string }>>({});
  // Cancellation Modal State
  const [cancelModalOrder, setCancelModalOrder] = useState<Order | null>(null);
  const [selectedReason, setSelectedReason] = useState<string>('Ordered by mistake');
  const [customReason, setCustomReason] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

const handleSubmitFeedback = async (orderId: string) => {
  const rating = localRatings[orderId];
  const feedback = localComments[orderId] || '';

  if (!rating) {
    return;
  }

  setSubmittingIds(prev => ({ ...prev, [orderId]: true }));
  try {
    const res = await api.post(`/orders/${orderId}/rate`, { rating, comment: feedback });
    if (res.status < 200 || res.status >= 300) {
      throw new Error('Failed to submit feedback');
    }
    // NAYA: submit successful hote hi local confirmation state set karo
    setSubmittedFeedback(prev => ({ ...prev, [orderId]: { rating, comment: feedback } }));
  } catch (err) {
    console.error(err);
  } finally {
    setSubmittingIds(prev => ({ ...prev, [orderId]: false }));
  }
};

  const handleConfirmCancel = async () => {
    if (!cancelModalOrder) return;

    const finalReason = selectedReason === 'Other / Custom reason' && customReason.trim()
      ? customReason.trim()
      : selectedReason;

    setIsCancelling(true);

    try {
      if (onCancelOrder) {
        onCancelOrder(cancelModalOrder.id, finalReason);
      } else {
        await api.post(`/orders/${cancelModalOrder.id}/cancel`, { reason: finalReason });
      }
    } catch (err) {
      console.error('Cancellation error:', err);
    } finally {
      setIsCancelling(false);
      setCancelModalOrder(null);
      setCustomReason('');
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white border border-slate-100 rounded-3xl p-8 text-center max-w-md mx-auto shadow-sm">
        <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Truck className="w-8 h-8" />
        </div>
        <h4 className="text-lg font-bold text-slate-800">No active orders</h4>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Your active food orders and real-time delivery status updates will appear here! Put together a basket and place an order to trigger real-time tracking.
        </p>
      </div>
    );
  }

  const getStepIndex = (status: OrderStatus) => {
    if (status === 'pending') return 0;
    if (status === 'preparing') return 1;
    if (status === 'out_for_delivery') return 2;
    if (status === 'delivered') return 3;
    return -1;
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Tracker Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Real-Time Order Tracking
            <span className="bg-emerald-500 text-white text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase animate-pulse shrink-0">
              • LIVE SYNC
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Watch your food move from the kitchen to your table</p>
        </div>
        <button
          onClick={onClearOrders}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 font-bold px-3 py-1.5 bg-slate-50 rounded-xl hover:bg-red-50 border border-slate-100 transition-all cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset History</span>
        </button>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {orders.map((order) => {
          const activeIndex = getStepIndex(order.status);
          const isCancelled = order.status === 'cancelled';
          const isDelivered = order.status === 'delivered';
          const isCancelable = !isDelivered && !isCancelled;
          
          return (
            <div
              key={order.id}
              className="lg:col-span-12 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
            >
              {/* Order quick overview */}
              <div className="md:col-span-4 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">{order.id}</span>
                    <h4 className="text-lg font-bold text-slate-800 mt-0.5">{order.restaurantName}</h4>
                  </div>
                  <span className={`text-[10px] font-mono font-extrabold uppercase px-2.5 py-1 rounded-md flex items-center gap-1 ${
                    isDelivered 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : isCancelled 
                        ? 'bg-red-100 text-red-700 border border-red-200' 
                        : 'bg-orange-100 text-orange-700 animate-pulse'
                  }`}>
                    {isCancelled && <XCircle className="w-3 h-3 text-red-600" />}
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Items in order */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Your Basket</span>
                  <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                    {order.items.map((it, i) => (
                      <div key={i} className="flex justify-between items-center text-xs font-medium text-slate-600 bg-slate-50/50 p-2 rounded-lg">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="bg-slate-200 text-slate-700 font-bold font-mono px-1 rounded-sm text-[10px]">
                            {it.quantity}x
                          </span>
                          <span className="truncate">{it.menuItem.name}</span>
                        </div>
                        <span className="font-mono font-bold text-slate-700 shrink-0">₹{it.menuItem.price * it.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bill details */}
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-sm font-bold text-slate-800">
                  <span className="font-medium text-slate-500 text-xs uppercase font-mono tracking-wider">Total Amount</span>
                  <span className="text-base text-orange-600 font-mono">₹{order.totalAmount}</span>
                </div>

                {/* Rider Details or Cancelled Info */}
                {!isDelivered && !isCancelled && (
                  <div className="flex flex-col gap-3">
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center font-bold">
                          {order.driverName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-700">{order.driverName}</p>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">{order.driverPhone}</p>
                        </div>
                      </div>
                      <a
                        href={`tel:${order.driverPhone}`}
                        className="w-8 h-8 bg-white border border-slate-200 hover:border-orange-200 text-slate-600 hover:text-orange-600 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>

                    {/* CANCEL ORDER BUTTON */}
                    <button
                      type="button"
                      onClick={() => {
                        setCancelModalOrder(order);
                        setSelectedReason('Ordered by mistake');
                        setCustomReason('');
                      }}
                      className="w-full flex items-center justify-center gap-1.5 text-xs text-red-600 hover:text-white font-bold py-2.5 bg-red-50 hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-2xl transition-all cursor-pointer shadow-2xs group"
                    >
                      <XCircle className="w-4 h-4 text-red-600 group-hover:text-white transition-colors" />
                      <span>Cancel Order</span>
                    </button>
                  </div>
                )}

                {/* Cancelled Notice Card */}
                {isCancelled && (
                  <div className="bg-red-50/90 border border-red-200 rounded-2xl p-4 flex flex-col gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-red-700 font-extrabold text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>Order Cancelled</span>
                    </div>
                    <p className="text-xs text-red-800 font-semibold leading-relaxed">
                      Reason: <span className="font-normal italic">{order.cancellationReason || 'Cancelled by customer'}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Self-service cancellation complete. Any payments made will be refunded automatically to your payment account.
                    </p>
                    {onReorder && (
                      <button
                        type="button"
                        onClick={() => onReorder(order.items)}
                        className="mt-1 w-full py-2 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reorder Items</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Steps progression visual */}
              <div className="md:col-span-4 flex flex-col gap-5 border-l-0 md:border-l border-slate-100 pl-0 md:pl-8">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">Delivery Progress</span>
                
                {isCancelled ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-4 items-start relative group">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 bg-red-600 border-red-600 text-white shadow-md shadow-red-100">
                        <XCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-red-600">Order Cancelled</p>
                        <p className="text-[10px] mt-0.5 font-medium leading-relaxed text-slate-500">
                          {order.cancellationReason || 'Cancelled by customer'}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 relative">
                    {STEPS.map((step, idx) => {
                      const isDone = idx <= activeIndex;
                      const isCurrent = idx === activeIndex;
                      const StepIcon = step.icon;

                      return (
                        <div key={idx} className="flex gap-4 items-start relative group">
                          {/* Connecting line */}
                          {idx < STEPS.length - 1 && (
                            <div className={`absolute left-4.5 top-9 w-0.5 h-8 -ml-[1px] ${
                              idx < activeIndex ? 'bg-orange-500' : 'bg-slate-100'
                            }`} />
                          )}

                          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                            isDone
                              ? isCurrent
                                ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100'
                                : 'bg-orange-50 border-orange-500 text-orange-600'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}>
                            <StepIcon className="w-4 h-4" />
                          </div>

                          <div>
                            <p className={`text-xs font-bold ${isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                              {step.label}
                            </p>
                            <p className={`text-[10px] mt-0.5 font-medium leading-relaxed ${isDone ? 'text-slate-500' : 'text-slate-400'}`}>
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STAR RATING & COMMENT SYSTEM FOR DELIVERED ORDERS */}
                {/* STAR RATING & COMMENT SYSTEM FOR DELIVERED ORDERS */}
                {isDelivered && (
                  <div className="mt-4 pt-4 border-t border-slate-150 flex flex-col gap-3">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Rate your experience
                    </span>

                    {(submittedFeedback[order.id] || (order.rating ? { rating: order.rating, comment: order.feedback || '' } : null)) ? (
                      (() => {
                        const submitted = submittedFeedback[order.id] || { rating: order.rating as number, comment: order.feedback || '' };
                        return (
                          <div className="bg-orange-50/50 p-3.5 rounded-2xl border border-orange-100/50 flex flex-col gap-1.5 animate-fade-in">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= submitted.rating
                                      ? 'text-amber-500 fill-amber-500'
                                      : 'text-slate-200'
                                  }`}
                                />
                              ))}
                              <span className="text-xs font-bold text-slate-700 ml-1.5">
                                {submitted.rating} / 5
                              </span>
                            </div>
                            {submitted.comment && (
                              <p className="text-xs text-slate-600 font-medium italic mt-0.5">
                                "{submitted.comment}"
                              </p>
                            )}
                            <span className="text-[9px] font-mono font-bold text-emerald-600 mt-1 uppercase tracking-wider">
                              ✓ Feedback submitted
                            </span>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">How was the food from {order.restaurantName}?</span>
                          <div className="flex items-center gap-1.5 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isSelected = star <= (localRatings[order.id] || 0);
                              const isHovered = star <= (localHoverRatings[order.id] || 0);
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setLocalRatings(prev => ({ ...prev, [order.id]: star }))}
                                  onMouseEnter={() => setLocalHoverRatings(prev => ({ ...prev, [order.id]: star }))}
                                  onMouseLeave={() => setLocalHoverRatings(prev => ({ ...prev, [order.id]: 0 }))}
                                  className="transition-transform hover:scale-125 focus:outline-hidden cursor-pointer"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      isHovered || isSelected
                                        ? 'text-amber-500 fill-amber-400'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-semibold text-slate-550">Short comment</span>
                          <input
                            type="text"
                            placeholder="Tasty food, speedy delivery!..."
                            value={localComments[order.id] || ''}
                            onChange={(e) => setLocalComments(prev => ({ ...prev, [order.id]: e.target.value }))}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-250 bg-white text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-orange-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSubmitFeedback(order.id)}
                          disabled={!localRatings[order.id] || submittingIds[order.id]}
                          className="w-full py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-orange-500/10 cursor-pointer active:scale-98 flex items-center justify-center gap-1.5"
                        >
                          {submittingIds[order.id] ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Map Visual Simulation */}
              <div className="md:col-span-4 flex flex-col gap-3">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Live Dispatch Grid (Nagpur Bounds)
                </span>
                
                <div className="relative h-56 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
                  
                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25" />
                  
                  {isCancelled ? (
                    <div className="absolute inset-0 bg-red-950/60 backdrop-blur-2xs flex flex-col items-center justify-center p-4 text-center z-30">
                      <div className="w-12 h-12 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center mb-2 border border-red-500/30">
                        <XCircle className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-extrabold text-white font-mono tracking-wider uppercase">
                        Order Dispatch Cancelled
                      </span>
                      <p className="text-[10px] text-red-200/80 mt-1 max-w-[200px]">
                        Route movement terminated.
                      </p>
                    </div>
                  ) : (
                    <>
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        {/* Dotted Delivery route */}
                        <path
                          d="M 15 15 Q 50 35 60 70 T 85 85"
                          fill="none"
                          stroke="#475569"
                          strokeWidth="1.5"
                          strokeDasharray="4,4"
                        />
                        {/* Active route cover */}
                        <path
                          d="M 15 15 Q 50 35 60 70 T 85 85"
                          fill="none"
                          stroke="#f97316"
                          strokeWidth="2.5"
                          strokeDasharray={order.status === 'out_for_delivery' ? "6,4" : "100"}
                          strokeDashoffset={order.status === 'out_for_delivery' ? 0 : 100 - getStepIndex(order.status) * 33.3}
                          className={`transition-all duration-1000 ${order.status === 'out_for_delivery' ? 'animate-route-flow' : ''}`}
                        />
                      </svg>

                      {/* Partner Restaurant Hub */}
                      <div className="absolute left-[12%] top-[12%] -translate-x-1/2 -translate-y-1/2 text-center z-10">
                        <div className="w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center border-2 border-white shadow-md text-white text-[10px] font-bold">
                          🍳
                        </div>
                        <span className="text-[8px] font-bold font-mono text-slate-400 bg-slate-950 px-1 rounded-md block mt-1 border border-slate-800 truncate max-w-[60px]">
                          REST
                        </span>
                      </div>

                      {/* Customer House */}
                      <div className="absolute right-[12%] bottom-[12%] translate-x-1/2 translate-y-1/2 text-center z-10">
                        <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white shadow-md text-white text-[10px] font-bold">
                          📍
                        </div>
                        <span className="text-[8px] font-bold font-mono text-emerald-400 bg-slate-950 px-1 rounded-md block mt-1 border border-slate-800">
                          DEST
                        </span>
                      </div>

                      {/* Scout/Trace Biker moving toward user location when status is out_for_delivery */}
                      {order.status === 'out_for_delivery' && (
                        <div className="absolute z-15 text-center animate-delivery-scout pointer-events-none">
                          <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center border border-white shadow-md text-white">
                            <Truck className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-[7px] font-mono font-bold bg-amber-500 text-white px-1 py-0.5 rounded-sm block mt-0.5 shadow-2xs uppercase tracking-wider">
                            ON THE WAY
                          </span>
                        </div>
                      )}

                      {/* Floating Biker Cursor (Uses Coordinate interpolation based on step) */}
                      {!isDelivered && (
                        <div
                          className="absolute z-20 transition-all duration-1000 ease-out text-center"
                          style={{
                            left: `${order.deliveryCoordinate.x}%`,
                            top: `${order.deliveryCoordinate.y}%`,
                            transform: 'translate(-50%, -50%)',
                          }}
                        >
                          <div className={`w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center border-2 border-white shadow-lg text-white ${
                            order.status === 'out_for_delivery' ? 'animate-rider-pulse animate-engine-vibe' : ''
                          }`}>
                            <Truck className="w-4 h-4 animate-bounce" />
                          </div>
                          <span className="text-[8px] font-mono font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded-sm block mt-1 shadow-xs uppercase tracking-wide">
                            RIDER
                          </span>
                        </div>
                      )}

                      {/* Legend / Status Overlay */}
                      <div className="absolute bottom-2 left-2 bg-slate-900/90 border border-slate-800 p-2 rounded-lg z-10 text-[9px] font-mono text-slate-400 max-w-[140px]">
                        <div className="flex items-center gap-1 text-orange-400 font-bold mb-1">
                          <span>• GPS SYNCED</span>
                        </div>
                        <p className="leading-snug">Rider coord: ({order.deliveryCoordinate.x.toFixed(0)}, {order.deliveryCoordinate.y.toFixed(0)})</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* CANCELLATION MODAL */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Cancel Order?</h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">{cancelModalOrder.id} • {cancelModalOrder.restaurantName}</p>
                </div>
              </div>
              <button
                onClick={() => setCancelModalOrder(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Are you sure you want to cancel this order? Please let us know the reason for cancellation:
            </p>

            <div className="flex flex-col gap-2">
              {CANCELLATION_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border text-xs font-semibold cursor-pointer transition-all ${
                    selectedReason === reason
                      ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-2xs'
                      : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100/80'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelReason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="accent-orange-500 w-4 h-4"
                  />
                  <span>{reason}</span>
                </label>
              ))}

              {selectedReason === 'Other / Custom reason' && (
                <textarea
                  rows={2}
                  placeholder="Please specify your reason for cancelling..."
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="w-full mt-1 p-3 rounded-2xl text-xs border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              )}
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl text-[11px] text-amber-800 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>Self-service cancellation is instant. Your order total of ₹{cancelModalOrder.totalAmount} will be refunded automatically.</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                className="px-4 py-2.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                Keep Order
              </button>

              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="px-5 py-2.5 text-xs font-extrabold bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl transition-all shadow-md shadow-red-600/20 cursor-pointer flex items-center gap-1.5"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

