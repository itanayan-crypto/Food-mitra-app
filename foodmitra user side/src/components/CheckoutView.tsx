import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Trash2, MapPin, Clock, CreditCard, 
  Coins, ArrowRight, ShieldCheck, CheckCircle2, 
  UtensilsCrossed, Truck, X, Sparkles, Check
} from 'lucide-react';
import { CartItem, UserProfile } from '../types';

interface CheckoutViewProps {
  user: UserProfile | null;
  onOpenLogin: () => void;
  onShowToast?: (message: string) => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onPlaceOrder: (payload: {
    items: CartItem[];
    promoCode?: string;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: string;
    deliveryAddress: {
      label: string;
      addressLine1: string;
      city: string;
      addressType: string;
    };
    deliverySlot: string;
    redeemedPoints: number;
  }) => Promise<any>;
  theme: 'light' | 'dark' | 'warm';
  rewardPoints: number;
  setRewardPoints: React.Dispatch<React.SetStateAction<number>>;
  appliedPromo: string;
  promoDiscount: number;
  onClearCart: () => void;
  onBackToHome: () => void;
  onViewOrders: () => void;
}

export default function CheckoutView({
  user,
  onOpenLogin,
  onShowToast,
  cartItems,
  onUpdateQuantity,
  onPlaceOrder,
  theme,
  rewardPoints,
  setRewardPoints,
  appliedPromo,
  promoDiscount,
  onClearCart,
  onBackToHome,
  onViewOrders
}: CheckoutViewProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // State Declarations
  const [selectedAddress, setSelectedAddress] = useState<'home' | 'work' | 'current'>('current');
  const [selectedSlot, setSelectedSlot] = useState<'express' | 'later-1' | 'later-2'>('express');
  const [selectedPayment, setSelectedPayment] = useState<'gpay' | 'phonepe' | 'card' | 'cod'>('gpay');
  const [isCoinsRedeemed, setIsCoinsRedeemed] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState<any | null>(null);
  
  // Real-time Order Stepper State
  const [trackingStep, setTrackingStep] = useState(0);

  // Address Pool for Nagpur
  const addressDetails = {
    current: {
      label: 'Current Location (Nagpur)',
      desc: 'Ramdaspeth, Wardha Road, Near VIP Road, Nagpur, 440010',
    },
    home: {
      label: 'Home Address',
      desc: 'Plot No. 42, Laxminagar, Near Water Tank, Nagpur, 440022',
    },
    work: {
      label: 'Work Office',
      desc: 'IT Park, Phase 2, Gayatri Nagar, Nagpur, 440022',
    }
  };

  // Delivery Slots
  const deliverySlots = [
    { id: 'express', title: 'Express Delivery', desc: 'Arrives in 25-35 mins', price: 40 },
    { id: 'later-1', title: 'Schedule for Later', desc: 'Lunch slot (12:30 PM - 1:30 PM)', price: 20 },
    { id: 'later-2', title: 'Schedule for Evening', desc: 'Snack slot (5:00 PM - 6:00 PM)', price: 20 },
  ];

  // Calculations
  const subtotal = cartItems.reduce((acc, ci) => acc + ci.menuItem.price * ci.quantity, 0);
  const activeDeliveryFee = selectedSlot === 'express' ? 40 : 20;
  const gstRate = 0.05; // 5% GST
  const calculatedGst = Math.round(subtotal * gstRate);
  
  // Coin redemption: 100 reward points = ₹25 off. Max 400 points (₹100) or rewardPoints limit.
  const redeemablePoints = Math.min(rewardPoints, 400); 
  const coinDiscountValue = isCoinsRedeemed ? Math.round(redeemablePoints * 0.25) : 0;

  // Final Promo Discount (inherited or custom check)
  const finalPromoDiscount = promoDiscount;

  // Net Total calculation
  const totalAmount = Math.max(0, subtotal - finalPromoDiscount - coinDiscountValue + activeDeliveryFee + calculatedGst);

  // Auto-advance the order tracker stepper once successful
  useEffect(() => {
    if (!orderSuccessData) return;
    
    setTrackingStep(0);
    const intervals = [
      setTimeout(() => setTrackingStep(1), 3500),   // Kitchen Preparing after 3.5s
      setTimeout(() => setTrackingStep(2), 7500),   // Driver Assigned after 7.5s
      setTimeout(() => setTrackingStep(3), 11500),  // Out for Delivery after 11.5s
    ];

    return () => {
      intervals.forEach(clearTimeout);
    };
  }, [orderSuccessData]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="w-20 h-20 bg-orange-100 dark:bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-10 h-10 text-orange-500" />
        </div>
        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">Login Required to Checkout</h3>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-sm mx-auto">
          Please sign in before placing your order. Your cart is ready and we can complete checkout once you're logged in.
        </p>
        <button
          onClick={() => {
            onOpenLogin();
            onShowToast?.('Please login to place your order.');
          }}
          className="mt-6 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-500/10"
        >
          Sign In to Checkout
        </button>
      </div>
    );
  }
  

  const handleTriggerPlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setIsPlacingOrder(true);

    try {
      // Simulate modern payment gateway processing latency
      await new Promise((resolve) => setTimeout(resolve, 1800));

      const payload = {
        items: cartItems,
        promoCode: appliedPromo || undefined,
        discountAmount: finalPromoDiscount + coinDiscountValue,
        totalAmount: totalAmount,
        paymentMethod: selectedPayment.toUpperCase(),
        deliveryAddress: {
          label: addressDetails[selectedAddress].label,
          addressLine1: addressDetails[selectedAddress].desc,
          city: 'Nagpur',
          addressType: selectedAddress === 'work' ? 'WORK' : 'HOME',
        },
        deliverySlot: selectedSlot,
        redeemedPoints: isCoinsRedeemed ? redeemablePoints : 0,
      };

      const result = await onPlaceOrder(payload);
      
      // If coins were redeemed, subtract points from customer balance
      if (isCoinsRedeemed) {
        setRewardPoints(prev => Math.max(0, prev - redeemablePoints));
      } else {
        // Award loyalty points for placing order (10% of order value)
        const earnedPoints = Math.round(totalAmount * 0.1);
        setRewardPoints(prev => prev + earnedPoints);
      }

      setOrderSuccessData(result || { id: 'FM-' + Math.floor(Math.random() * 900000 + 100000), totalAmount });
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to place order. Please try again.';
      onShowToast?.(message);
      console.error(err);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleFinishAndRedirect = () => {
    onClearCart();
    setOrderSuccessData(null);
    onViewOrders(); // Switch tab to Order Tracker
  };

  if (cartItems.length === 0 && !orderSuccessData) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="w-20 h-20 bg-orange-100 dark:bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-orange-500 animate-bounce" />
        </div>
        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">Your Basket is Empty</h3>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-sm mx-auto">
          Please add some delicious Nagpur regional culinary dishes or recommended foods into your cart before checking out!
        </p>
        <button
          onClick={onBackToHome}
          className="mt-6 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-500/10"
        >
          Explore Restaurants
        </button>
      </div>
    );
  }

  // Styles
  const cardBg = isDark 
    ? 'bg-slate-900/90 border border-slate-800' 
    : isWarm 
      ? 'bg-[#fdfaf2] border border-amber-100' 
      : 'bg-white border border-slate-100';

  const textPrimary = isDark ? 'text-white' : 'text-slate-800';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-orange-500 flex items-center gap-2">
            Secure Food Checkout
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Review your order list, pick your preferred address, and complete payment below.
          </p>
        </div>
        <button
          onClick={onBackToHome}
          className="self-start md:self-auto text-xs font-bold text-orange-500 hover:text-orange-600 bg-orange-500/10 px-4 py-2 rounded-xl transition-all cursor-pointer"
        >
          ← Return to Menu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Order Roster, Address, Payment Methods */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Section 1: Order Summary & Roster Review */}
          <div className={`p-6 rounded-3xl shadow-xs ${cardBg}`}>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-500" />
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100">1. Order Summary & Review</h3>
              </div>
              <span className="text-xs font-mono font-bold text-slate-400">
                {cartItems.reduce((sum, ci) => sum + ci.quantity, 0)} Items Added
              </span>
            </div>

            <div className="flex flex-col gap-3.5 max-h-96 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div 
                  key={item.menuItem.id} 
                  className="flex gap-4 items-center justify-between p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/40 hover:border-slate-200 transition-all"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`w-3 h-3 border rounded-xs shrink-0 flex items-center justify-center ${
                      item.menuItem.isVeg 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 text-[8px] font-black' 
                        : 'border-rose-500 bg-rose-500/10 text-rose-500 text-[8px] font-black'
                    }`}>
                      ●
                    </span>
                    <div className="truncate">
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate">
                        {item.menuItem.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        ₹{item.menuItem.price} each • Restaurant: {item.restaurantName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    {/* Item Quantity Controller */}
                    <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1 px-2.5 gap-2.5 shadow-xs text-xs">
                      <button
                        onClick={() => onUpdateQuantity(item.menuItem.id, -1)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-black px-1 text-sm cursor-pointer"
                        title="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="w-4 text-center font-bold text-slate-800 dark:text-slate-100 font-mono">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.menuItem.id, 1)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-black px-1 text-sm cursor-pointer"
                        title="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-mono text-sm font-black text-slate-800 dark:text-slate-100 w-16 text-right">
                      ₹{item.menuItem.price * item.quantity}
                    </span>

                    <button
                      onClick={() => onUpdateQuantity(item.menuItem.id, -item.quantity)}
                      className="text-slate-300 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Remove Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Delivery Address & Slot Picker */}
          <div className={`p-6 rounded-3xl shadow-xs ${cardBg}`}>
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <MapPin className="w-5 h-5 text-orange-500" />
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100">2. Delivery Address & Slot Picker</h3>
            </div>

            {/* Address cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {(Object.keys(addressDetails) as Array<keyof typeof addressDetails>).map((key) => {
                const isSelected = selectedAddress === key;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedAddress(key)}
                    className={`p-4 rounded-2xl text-left border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      isSelected 
                        ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15' 
                        : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                    }`}
                  >
                    <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md self-start ${
                      isSelected 
                        ? 'bg-orange-500 text-white' 
                        : isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200/60 text-slate-600'
                    }`}>
                      {key}
                    </span>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">
                      {addressDetails[key].label}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-semibold">
                      {addressDetails[key].desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Slot picker */}
            <h4 className="text-xs font-mono font-black uppercase text-slate-400 mb-3 tracking-wider">Select Delivery Window</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {deliverySlots.map((slot) => {
                const isSelected = selectedSlot === slot.id;
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot.id as any)}
                    className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex justify-between items-center ${
                      isSelected 
                        ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15' 
                        : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock className={`w-4 h-4 ${isSelected ? 'text-orange-500' : 'text-slate-400'}`} />
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{slot.title}</h4>
                        <p className="text-[9px] text-slate-400 mt-0.5">{slot.desc}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-black text-slate-600 dark:text-slate-400">
                      ₹{slot.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Payment Method Selection */}
          <div className={`p-6 rounded-3xl shadow-xs ${cardBg}`}>
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <CreditCard className="w-5 h-5 text-orange-500" />
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100">3. Select Payment Mode</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {/* UPI GPay */}
              <button
                onClick={() => setSelectedPayment('gpay')}
                className={`p-4 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                  selectedPayment === 'gpay'
                    ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15'
                    : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-black text-blue-600 text-[11px]">
                  G
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">Google Pay</h4>
                  <p className="text-[9px] text-slate-400">Instant UPI</p>
                </div>
              </button>

              {/* PhonePe */}
              <button
                onClick={() => setSelectedPayment('phonepe')}
                className={`p-4 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                  selectedPayment === 'phonepe'
                    ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15'
                    : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center font-black text-purple-600 text-[11px]">
                  P
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">PhonePe</h4>
                  <p className="text-[9px] text-slate-400">UPI Gateway</p>
                </div>
              </button>

              {/* Credit Card */}
              <button
                onClick={() => setSelectedPayment('card')}
                className={`p-4 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                  selectedPayment === 'card'
                    ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15'
                    : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center font-black text-amber-700 text-xs">
                  💳
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">Credit / Debit</h4>
                  <p className="text-[9px] text-slate-400">Visa/Mastercard</p>
                </div>
              </button>

              {/* Cash On Delivery */}
              <button
                onClick={() => setSelectedPayment('cod')}
                className={`p-4 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                  selectedPayment === 'cod'
                    ? 'bg-orange-500/5 border-orange-500 ring-2 ring-orange-500/15'
                    : 'bg-slate-50/20 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center font-black text-emerald-600 text-xs">
                  💵
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">Cash (COD)</h4>
                  <p className="text-[9px] text-slate-400">Pay on delivery</p>
                </div>
              </button>
            </div>

            {/* Loyalty coins module */}
            {rewardPoints > 0 && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-500/[0.04] to-amber-500/[0.04] border border-orange-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-start gap-3">
                  <Coins className="w-5.5 h-5.5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      Redeem Mitra Loyalty Coins
                    </h4>
                    <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      You have <span className="font-extrabold text-amber-600">{rewardPoints} Coins</span>. 
                      Redeem <span className="font-bold">{redeemablePoints} coins</span> for an instant discount of <span className="font-extrabold text-emerald-500">₹{Math.round(redeemablePoints * 0.25)}</span>!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCoinsRedeemed(!isCoinsRedeemed)}
                  className={`px-4.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                    isCoinsRedeemed
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs'
                      : 'bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-500/10'
                  }`}
                >
                  {isCoinsRedeemed ? '✓ Redeemed' : 'Apply Points'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Total summary block & Place order CTA */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
          
          <div className={`p-6 rounded-3xl shadow-sm ${cardBg}`}>
            <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-500 mb-4 border-b border-slate-100 dark:border-slate-800/60 pb-2">
              Payment Summary Slip
            </h3>

            <div className="flex flex-col gap-3 text-xs font-medium text-slate-500 dark:text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>Basket Subtotal</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold">₹{subtotal}</span>
              </div>

              {finalPromoDiscount > 0 && (
                <div className="flex justify-between text-orange-500 font-bold">
                  <span>Promo Discount ({appliedPromo})</span>
                  <span>-₹{finalPromoDiscount}</span>
                </div>
              )}

              {isCoinsRedeemed && (
                <div className="flex justify-between text-emerald-500 font-bold">
                  <span>Mitra Coins Discount</span>
                  <span>-₹{coinDiscountValue}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Partner Fee</span>
                <span>₹{activeDeliveryFee}</span>
              </div>

              <div className="flex justify-between">
                <span>Govt Taxes & GST (5%)</span>
                <span>₹{calculatedGst}</span>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex justify-between items-center">
              <span className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Total Amount Payable</span>
              <span className="text-2xl font-black text-orange-600 font-mono">₹{totalAmount}</span>
            </div>

            {/* Safety pledge */}
            <div className="mt-5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/40 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                FoodMitra Assured Quality Delivery. Hygiene certified partners only. Safe tamper-proof packages delivered contactless to your doorstep.
              </p>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handleTriggerPlaceOrder}
              disabled={isPlacingOrder}
              className="w-full mt-5 py-4 bg-orange-500 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-orange-500/15 hover:shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {isPlacingOrder ? (
                <>
                  <span className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4.5 h-4.5" />
                  <span>Place Order (₹{totalAmount})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full screen Success Confirmation & Live Tracking stepper */}
      {orderSuccessData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/85 backdrop-blur-md" />
          
          <div className={`relative max-w-xl w-full p-8 rounded-4xl shadow-2xl z-10 text-center animate-scale-in border ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'
          }`}>
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-5 animate-pulse">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-black text-slate-800 dark:text-white">Order Successfully Placed!</h3>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-1 font-mono">
              ID: {orderSuccessData.id} • Paid ₹{orderSuccessData.totalAmount} via {selectedPayment.toUpperCase()}
            </p>

            <p className="text-sm font-semibold text-slate-500 dark:text-slate-300 mt-4 max-w-md mx-auto leading-relaxed">
              Your gourmet basket has been synchronized with the live kitchen terminal. Here is your real-time tracking feed:
            </p>

            {/* Stepper tracking progress indicator */}
            <div className="my-8 relative pl-6 text-left max-w-sm mx-auto">
              {/* Stepper Vertical line */}
              <div className="absolute left-[13px] top-3.5 bottom-3.5 w-0.5 bg-slate-200 dark:bg-slate-800">
                <div 
                  className="w-full bg-orange-500 transition-all duration-1000"
                  style={{ height: `${(trackingStep / 3) * 100}%` }}
                />
              </div>

              {/* Steps array */}
              {[
                { label: 'Order Confirmed', desc: 'Accepted by Kitchen Terminal', icon: CheckCircle2 },
                { label: 'Kitchen Preparing', desc: 'Infusing Nagpur special masala & garnish', icon: UtensilsCrossed },
                { label: 'Driver Assigned', desc: 'Rider reaching restaurant hub', icon: Truck },
                { label: 'Out for Delivery', desc: 'Rider heading to Nagpur address', icon: MapPin },
              ].map((step, idx) => {
                const isPassed = idx <= trackingStep;
                const isActive = idx === trackingStep;
                const IconComponent = step.icon;

                return (
                  <div key={idx} className="flex gap-4 items-start mb-6 last:mb-0 relative">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border z-10 transition-all ${
                      isPassed
                        ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/20'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}>
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h4 className={`text-xs sm:text-sm font-black flex items-center gap-1.5 ${
                        isPassed ? 'text-slate-800 dark:text-white' : 'text-slate-400'
                      }`}>
                        <span>{step.label}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                        )}
                      </h4>
                      <p className={`text-[10px] mt-0.5 font-semibold ${
                        isPassed ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400/70'
                      }`}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stepper feedback banner */}
            <div className="p-4 rounded-3xl bg-amber-500/[0.04] border border-amber-500/10 text-xs text-amber-600 dark:text-amber-400 font-extrabold flex items-center justify-center gap-2 mb-6">
              <Sparkles className="w-4 h-4 shrink-0 animate-spin" />
              <span>Tip: Refresh this dashboard to see real-time map route delivery tracing!</span>
            </div>

            <button
              onClick={handleFinishAndRedirect}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-lg shadow-orange-500/10"
            >
              Go to Real-Time Delivery Tracker
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
