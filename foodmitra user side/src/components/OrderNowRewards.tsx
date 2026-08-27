import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, MapPin, Sparkles, CheckCircle2, Loader2, PartyPopper, CreditCard, Wallet } from 'lucide-react';
import { MenuItem, UserProfile } from '../types';
import SpinWheel, { SpinSlice } from './SpinWheel';

interface OrderNowRewardsProps {
  item: MenuItem;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
  user: UserProfile | null;
  theme: 'light' | 'dark' | 'warm';
  rewardPoints: number;
  onClose: () => void;
  onOrderPlaced: (orderId: string, newRewardPointsTotal: number) => void;
  onShowToast: (msg: string) => void;
}

type Stage = 'review' | 'checkout' | 'placing' | 'success' | 'spin' | 'done';

const COINS_FOR_ORDER = 50;

export default function OrderNowRewards({
  item,
  restaurantId,
  restaurantName,
  quantity,
  user,
  theme,
  rewardPoints,
  onClose,
  onOrderPlaced,
  onShowToast,
}: OrderNowRewardsProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const [stage, setStage] = useState<Stage>('review');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [finalReward, setFinalReward] = useState<SpinSlice | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const textMuted = isDark ? 'text-slate-400' : isWarm ? 'text-amber-900/60' : 'text-slate-500';

  const total = item.price * quantity;

  // --- STEP 1: Place the order directly against the backend ---
  const handleConfirmOrder = async () => {
    setStage('placing');
    setErrorMsg(null);

    const orderPayload = {
      restaurantId,
      paymentMethod: 'CASH',
      items: [{ menuItem: item, quantity }],
      deliveryAddress: {
        label: user?.address ? 'Saved Address' : 'Current Location',
        city: user?.city || 'Nagpur',
        addressLine1: user?.address || 'Current Location',
        addressType: 'HOME',
      },
      notes: 'Placed via Order Now & Spin Wheel',
      totalAmount: total,
    };

    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post('/orders', orderPayload);
      if (res.status >= 200 && res.status < 300) {
        const newOrderId = res.data?.data?.id;
        setOrderId(newOrderId);
        setStage('success');
        onShowToast('🎉 Order placed! Spin the wheel for your reward.');
        // brief celebratory pause before revealing the wheel
        setTimeout(() => setStage('spin'), 1400);
      } else {
        setErrorMsg('Failed to place order. Please try again.');
        setStage('review');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Connection error. Please try again.');
      setStage('review');
    }
  };

  // --- STEP 2: Persist the spin result against the order on the backend ---
  const handleSpinComplete = async (slice: SpinSlice) => {
    setFinalReward(slice);
    if (!orderId) return;

    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/orders/${orderId}/claim-reward`, {
        type: slice.type,
        value: slice.reward,
        code: slice.code,
      });
      const updatedTotal =
        res.data?.data?.rewardPoints !== undefined
          ? res.data.data.rewardPoints
          : rewardPoints + COINS_FOR_ORDER;
      onOrderPlaced(orderId, updatedTotal);
    } catch (err) {
      console.error(err);
      // Even if the claim call fails, don't block the user — fall back to a local estimate.
      onOrderPlaced(orderId, rewardPoints + COINS_FOR_ORDER);
    } finally {
      setStage('done');
    }
  };

  return (
    <div className={`min-h-screen pb-20 ${containerBg} transition-colors duration-300`}>
      {/* Top bar */}
      <div
        className={`sticky top-0 z-40 backdrop-blur-md border-b flex items-center justify-between px-4 sm:px-8 py-4 ${
          isDark ? 'bg-slate-950/80 border-slate-900' : isWarm ? 'bg-[#fcf8f2]/80 border-amber-100/50' : 'bg-white/80 border-slate-100'
        }`}
      >
        <button
          onClick={onClose}
          disabled={stage === 'placing'}
          className={`flex items-center gap-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all hover:scale-102 disabled:opacity-40 ${
            isDark ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-orange-500'
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-orange-500" />
          <span>{stage === 'done' ? 'Back to Menu' : 'Cancel'}</span>
        </button>
        <span className="text-[10px] font-mono font-black uppercase text-orange-500 tracking-widest bg-orange-500/5 px-2.5 py-1 rounded-full border border-orange-500/10">
          Order Now & Spin Wheel
        </span>
      </div>

      <div className="max-w-xl mx-auto px-4 sm:px-8 mt-8 flex flex-col gap-6">
        {(stage === 'review' || stage === 'checkout' || stage === 'placing') && (
          <>
            <div className={`rounded-3xl border-2 p-6 shadow-xl ${cardBg}`}>
              <div className="flex items-center gap-4">
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80'}
                  alt={item.name}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="font-black text-base leading-tight truncate">{item.name}</h2>
                  <p className={`text-xs mt-1 ${textMuted}`}>{restaurantName}</p>
                  <p className="text-xs font-mono font-bold text-orange-500 mt-1">
                    Qty {quantity} × ₹{item.price} = ₹{total}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-dashed border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span className={textMuted}>
                  Delivering to: <span className="font-bold text-slate-700 dark:text-slate-200">{user?.address || 'Current Location'}, {user?.city || 'Nagpur'}</span>
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                <span>State Certified Clean Kitchen • 100% Spill-proof Smart Packaging</span>
              </div>

              <div className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500/5 border border-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
                <Sparkles className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                <span>Complete this order to instantly earn +{COINS_FOR_ORDER} Mitra Coins and unlock a free spin!</span>
              </div>

              {errorMsg && (
                <p className="mt-4 text-xs font-bold text-rose-500 text-center">{errorMsg}</p>
              )}

              {stage === 'review' && (
                <button
                  onClick={() => setStage('checkout')}
                  className="mt-6 w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-98 disabled:opacity-70 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-orange-500/20 cursor-pointer flex items-center justify-center gap-2.5 transition-all"
                >
                  <Sparkles className="w-4.5 h-4.5" />
                  <span>Continue to Checkout</span>
                </button>
              )}

              {stage === 'checkout' && (
                <div className="mt-6 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-orange-500" />
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">Checkout</p>
                        <p className="text-sm font-black text-slate-800 dark:text-slate-100">Cash on Delivery</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-black text-orange-500">₹{total}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black">
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span>+{COINS_FOR_ORDER} Mitra Coins will be added after order confirms</span>
                  </div>
                  <button
                    onClick={handleConfirmOrder}
                    className="mt-4 w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-98 disabled:opacity-70 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-orange-500/20 cursor-pointer flex items-center justify-center gap-2.5 transition-all"
                  >
                    <Sparkles className="w-4.5 h-4.5" />
                    <span>Confirm Order • ₹{total}</span>
                  </button>
                </div>
              )}

              {stage === 'placing' && (
                <div className="mt-6 flex justify-center items-center gap-2 text-sm font-black text-orange-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Placing your order...</span>
                </div>
              )}
            </div>
          </>
        )}

        {stage === 'success' && (
          <div className={`rounded-3xl border-2 p-10 shadow-xl flex flex-col items-center text-center gap-3 ${cardBg}`}>
            <PartyPopper className="w-12 h-12 text-orange-500 animate-bounce" />
            <h2 className="font-black text-lg">Order Placed!</h2>
            <p className={`text-xs ${textMuted}`}>Getting your Spin Wheel ready...</p>
          </div>
        )}

        {stage === 'spin' && (
          <div className="flex flex-col gap-4">
            <div className={`rounded-3xl border-2 p-5 shadow-xl flex items-center gap-3 ${cardBg}`}>
              <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
              <p className="text-xs font-bold">
                Order confirmed! You've earned <span className="text-orange-500">+{COINS_FOR_ORDER} Mitra Coins</span> — spin below to claim a bonus reward.
              </p>
            </div>
            <SpinWheel
              theme={theme}
              userCoins={rewardPoints + COINS_FOR_ORDER}
              costPerSpin={COINS_FOR_ORDER}
              onSpinComplete={handleSpinComplete}
            />
          </div>
        )}

        {stage === 'done' && finalReward && (
          <div className={`rounded-3xl border-2 p-10 shadow-xl flex flex-col items-center text-center gap-4 ${cardBg}`}>
            <Sparkles className="w-12 h-12 text-amber-500" />
            <h2 className="font-black text-lg">You won: {finalReward.text}!</h2>
            {finalReward.code && (
              <span className="text-xs font-mono font-black bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full border border-orange-500/20">
                Code: {finalReward.code}
              </span>
            )}
            <p className={`text-xs ${textMuted}`}>
              Your order is being prepared and your reward has been saved to your account.
            </p>
            <button
              onClick={onClose}
              className="mt-2 w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-2xl text-xs font-black shadow-md cursor-pointer transition-all"
            >
              Track My Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
