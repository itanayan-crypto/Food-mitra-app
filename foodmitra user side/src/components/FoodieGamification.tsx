import React, { useState, useEffect } from 'react';
import { 
  Trophy, Coins, Sparkles, RotateCw, Check, Gift, Gamepad2, 
  Flame, Award, ShoppingBag, Info, ArrowRight, Star
} from 'lucide-react';
import { MenuItem } from '../types';

interface FoodieGamificationProps {
  rewardPoints: number;
  setRewardPoints: React.Dispatch<React.SetStateAction<number>>;
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  onShowToast: (msg: string) => void;
}

export default function FoodieGamification({
  rewardPoints,
  setRewardPoints,
  onAddToCart,
  theme,
  onShowToast,
}: FoodieGamificationProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // State for Daily Streak
  const [streakDays, setStreakDays] = useState<number>(() => {
    return parseInt(localStorage.getItem('fm_streak_count') || '3', 10);
  });
  const [claimedToday, setClaimedToday] = useState<boolean>(() => {
    const lastClaim = localStorage.getItem('fm_last_claim_date');
    const todayStr = new Date().toDateString();
    return lastClaim === todayStr;
  });

  // State for Spin Wheel
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinCompleted, setSpinCompleted] = useState(false);
  const [spinPrize, setSpinPrize] = useState<string | null>(null);
  const [hasSpunToday, setHasSpunToday] = useState<boolean>(() => {
    return localStorage.getItem('fm_last_spin_date') === new Date().toDateString();
  });

  // State for Scratch Card
  const [scratchBought, setScratchBought] = useState(false);
  const [scratchScratched, setScratchScratched] = useState(false);
  const [scratchPrize, setScratchPrize] = useState<{ text: string; coins: number; code?: string } | null>(null);

  // Daily Streak handler
  const handleClaimDaily = () => {
    if (claimedToday) return;
    
    const newStreak = streakDays >= 7 ? 1 : streakDays + 1;
    const rewards = [10, 15, 20, 25, 30, 45, 100];
    const earnedCoins = rewards[newStreak - 1];

    setStreakDays(newStreak);
    setRewardPoints(prev => prev + earnedCoins);
    setClaimedToday(true);

    localStorage.setItem('fm_streak_count', newStreak.toString());
    localStorage.setItem('fm_last_claim_date', new Date().toDateString());

    onShowToast(`Streak Claimed! +${earnedCoins} Mitra Coins credited to your ledger.`);
  };

  // Spin Wheel handler
  const handleSpinWheel = () => {
    if (isSpinning || hasSpunToday) return;

    setIsSpinning(true);
    setSpinCompleted(false);

    // Dynamic random rotation mapping to prize wedges
    const wedges = [
      { text: '10 Coins', reward: 10 },
      { text: 'Free Delivery', code: 'WHEELDEL' },
      { text: '50 Coins', reward: 50 },
      { text: 'Free Sweet Combo', code: 'SWEETWHEEL' },
      { text: '25 Coins', reward: 25 },
      { text: '100 GOLD Coins!', reward: 100 },
      { text: '30 Coins', reward: 30 },
      { text: 'Try Again Next Time', reward: 0 }
    ];

    const randomIndex = Math.floor(Math.random() * wedges.length);
    // Each wedge is 45 degrees. Align the index center.
    const wedgeAngle = 45;
    const targetAngle = 3600 + (randomIndex * wedgeAngle) + 22.5; // Multiple full spins plus wedge offset

    setRotation(targetAngle);

    setTimeout(() => {
      setIsSpinning(false);
      setSpinCompleted(true);
      const chosen = wedges[randomIndex];
      setSpinPrize(chosen.text);
      setHasSpunToday(true);
      localStorage.setItem('fm_last_spin_date', new Date().toDateString());

      if (chosen.reward) {
        setRewardPoints(prev => prev + chosen.reward);
        onShowToast(`Congratulations! You won ${chosen.text}!`);
      } else if (chosen.code) {
        // Add to unlocked coupons
        const saved = localStorage.getItem('unlocked_coupons');
        const list = saved ? JSON.parse(saved) : [];
        if (!list.includes(chosen.code)) {
          list.push(chosen.code);
          localStorage.setItem('unlocked_coupons', JSON.stringify(list));
        }
        onShowToast(`Wow! Unlocked coupon code "${chosen.code}"! Check your Coupons folder.`);
      } else {
        onShowToast(`Aww, better luck next time! Your daily spin is completed.`);
      }
    }, 4000);
  };

  // Buy Scratch Card handler
  const handleBuyScratchCard = () => {
    if (rewardPoints < 50) {
      onShowToast('Error: You need at least 50 Mitra Coins to purchase a Scratch Card!');
      return;
    }

    setRewardPoints(prev => prev - 50);
    setScratchBought(true);
    setScratchScratched(false);
    
    // Choose random prizes
    const prizes = [
      { text: '3 Spicy Chillies matched! You win 150 Coins!', coins: 150 },
      { text: '3 Sweet Gulab Jamuns matched! Free Dessert Combo coupon!', coins: 0, code: 'SCRATCHSWEET' },
      { text: '2 Golden Bowls matched! You win 75 Coins!', coins: 75 },
      { text: '3 Orange Slices matched! You win 60 Coins!', coins: 60 },
      { text: 'Better luck next card! Consolation prize 10 Coins.', coins: 10 },
    ];
    const chosen = prizes[Math.floor(Math.random() * prizes.length)];
    setScratchPrize(chosen);
  };

  // Reveal Scratch Card
  const handleScratchReveal = () => {
    if (!scratchBought || scratchScratched) return;
    setScratchScratched(true);

    if (scratchPrize) {
      if (scratchPrize.coins) {
        setRewardPoints(prev => prev + scratchPrize.coins);
      }
      if (scratchPrize.code) {
        const saved = localStorage.getItem('unlocked_coupons');
        const list = saved ? JSON.parse(saved) : [];
        if (!list.includes(scratchPrize.code)) {
          list.push(scratchPrize.code);
          localStorage.setItem('unlocked_coupons', JSON.stringify(list));
        }
      }
    }
  };

  // Quests Data
  const quests = [
    { 
      id: 'saoji', 
      title: 'Saoji Firebrand Quest', 
      desc: 'Order any fiery Saoji recipe from Nagpur culinary kitchens.', 
      progress: 0, 
      target: 1, 
      reward: 100, 
      badge: '🌶️ Saoji Slayer' 
    },
    { 
      id: 'referral', 
      title: 'Squad Goals Initiator', 
      desc: 'Get 2 foodie friends to sign up using your referral link.', 
      progress: 1, 
      target: 2, 
      reward: 250, 
      badge: '🤝 Foodie Patron' 
    },
    { 
      id: 'nutrition', 
      title: 'Clean Calorie Matcher', 
      desc: 'Order any meal under 400 calories using Smart Health Filters.', 
      progress: 0, 
      target: 1, 
      reward: 120, 
      badge: '🥗 Organic Guru' 
    },
    { 
      id: 'loyalty', 
      title: 'Nagpur Food Guru', 
      desc: 'Order 5 delicious meals from our certified local partners.', 
      progress: 3, 
      target: 5, 
      reward: 400, 
      badge: '👑 Culinary Royalty' 
    }
  ];

  // Colors & styling mapping
  const containerClass = "flex flex-col gap-8 py-2 animate-fade-in";
  
  const subCardClass = `p-5 rounded-2xl border transition-all duration-300 ${
    isDark 
      ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700/80 shadow-md shadow-black/10' 
      : isWarm 
        ? 'bg-white border-amber-100 hover:border-amber-200/80 hover:shadow-md' 
        : 'bg-white border-slate-200/60 hover:border-slate-300/60 hover:shadow-md'
  }`;

  return (
    <div className={containerClass}>
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-dashed border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <Gamepad2 className="w-6 h-6 animate-pulse" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-none">Foodie Play & Rewards</h1>
              <p className={`text-xs mt-1.5 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Level up your foodie profile, claim loyalty coins, and play games to win free gourmet meals!
              </p>
            </div>
          </div>
        </div>

        {/* Floating Coin Ledger Badge */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-3 shadow-lg shadow-orange-500/10 flex items-center gap-3 shrink-0">
          <Coins className="w-8 h-8 animate-bounce" />
          <div>
            <p className="text-[9px] font-mono font-bold uppercase tracking-widest leading-none text-white/85">Current Balance</p>
            <p className="text-lg font-black leading-none mt-1">{rewardPoints} Mitra Coins</p>
          </div>
        </div>
      </div>

      {/* Grid of Daily login tracker and Spin the Wheel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Daily Login Streak Tracker (Left: 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className={subCardClass}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
                <h3 className="text-sm font-black uppercase tracking-wide">Daily Login Streak</h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-orange-500/10 text-orange-600 px-2.5 py-0.5 rounded-full">
                Streak: {streakDays}/7 Days
              </span>
            </div>

            <p className={`text-xs mb-5 font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Claim your daily reward to build your culinary streak. Complete Day 7 to unlock a premium chest of 100 bonus coins!
            </p>

            {/* Calendar list */}
            <div className="grid grid-cols-4 gap-2 mb-5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const isClaimed = day < streakDays || (day === streakDays && claimedToday);
                const isCurrent = day === streakDays && !claimedToday;
                const coinRewards = [10, 15, 20, 25, 30, 45, 100];
                return (
                  <div
                    key={day}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-between gap-1 text-center transition-all ${
                      isClaimed
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                        : isCurrent
                          ? 'border-orange-500 bg-orange-500/5 text-orange-500 scale-102 ring-1 ring-orange-500/20'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <span className="text-[9px] font-mono font-black uppercase tracking-wider block">Day {day}</span>
                    <span className="text-base block">
                      {isClaimed ? '✓' : day === 7 ? '🎁' : '🌟'}
                    </span>
                    <span className="text-[9px] font-mono font-extrabold font-black block">+{coinRewards[day-1]}</span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleClaimDaily}
              disabled={claimedToday}
              className={`w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                claimedToday
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed text-center'
                  : 'bg-orange-500 hover:bg-orange-600 active:scale-98 text-white shadow-md shadow-orange-500/20 cursor-pointer'
              }`}
            >
              {claimedToday ? 'Claimed Today! Check back tomorrow' : "Claim Today's Bonus Coins"}
            </button>
          </div>

          {/* Interactive scratch card */}
          <div className={subCardClass}>
            <div className="flex items-center gap-2 mb-3">
              <Gift className="w-5 h-5 text-indigo-500" />
              <h3 className="text-sm font-black uppercase tracking-wide">Scratch & Win Card</h3>
            </div>
            
            <p className={`text-xs mb-4 font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Purchase a virtual gourmet scratch card for 50 coins. Scratch to win cash rebates, dessert vouchers, and gold payouts!
            </p>

            {!scratchBought ? (
              <button
                onClick={handleBuyScratchCard}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all hover:scale-101 active:scale-99 cursor-pointer"
              >
                Buy Scratch Card for 50 Coins
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                <div 
                  onClick={handleScratchReveal}
                  className={`h-24 rounded-2xl border-2 border-dashed border-indigo-500/40 flex items-center justify-center p-4 text-center cursor-pointer relative overflow-hidden transition-all ${
                    scratchScratched 
                      ? 'bg-indigo-500/5' 
                      : 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white hover:scale-[1.01]'
                  }`}
                >
                  {!scratchScratched ? (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl animate-bounce">✨</span>
                      <span className="text-[10px] font-mono font-black uppercase tracking-widest mt-1">CLICK TO SCRATCH CARD</span>
                    </div>
                  ) : (
                    <div className="animate-fade-in flex flex-col items-center">
                      <span className="text-2xl">🎉</span>
                      <span className="text-xs font-extrabold text-indigo-500 dark:text-indigo-400 mt-1">{scratchPrize?.text}</span>
                      {scratchPrize?.code && (
                        <span className="font-mono text-[10px] font-black bg-indigo-500/15 px-2.5 py-0.5 rounded-md mt-1">Code: {scratchPrize.code}</span>
                      )}
                    </div>
                  )}
                </div>

                {scratchScratched && (
                  <button
                    onClick={() => setScratchBought(false)}
                    className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                  >
                    Play Another Card
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Spin-to-Win Wheel of Fortune (Right: 7 cols) */}
        <div className="lg:col-span-7">
          <div className={`${subCardClass} h-full flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-amber-500" />
                  <h3 className="text-sm font-black uppercase tracking-wide">Daily Culinary Spin Wheel</h3>
                </div>
                {hasSpunToday && (
                  <span className="text-[9px] font-mono font-black bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-sm">
                    COMPLETED
                  </span>
                )}
              </div>
              <p className={`text-xs mb-5 font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Spin Nagpur's lucky spinner once every 24 hours to win golden multipliers, free desserts, and express coupon vouchers.
              </p>
            </div>

            {/* Spinner Graphic and Arrow Pointer */}
            <div className="flex flex-col items-center justify-center my-6 relative">
              
              {/* Top pointer arrow */}
              <div className="absolute top-[-10px] z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-orange-600 filter drop-shadow-md" />

              {/* Spin Wheel Disc */}
              <div 
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border-4 border-slate-700 dark:border-slate-800 relative shadow-2xl flex items-center justify-center overflow-hidden"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? 'transform 4s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'none',
                  background: 'conic-gradient(from 0deg, #f97316 0deg 45deg, #1e293b 45deg 90deg, #eab308 90deg 135deg, #6366f1 135deg 180deg, #f43f5e 180deg 225deg, #10b981 225deg 270deg, #a855f7 270deg 315deg, #3b82f6 315deg 360deg)'
                }}
              >
                {/* Visual dividers & wedges text helper overlay (simplified representation for beautiful visuals) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-[2px] bg-white/20 rotate-0 absolute" />
                  <div className="w-full h-[2px] bg-white/20 rotate-45 absolute" />
                  <div className="w-full h-[2px] bg-white/20 rotate-90 absolute" />
                  <div className="w-full h-[2px] bg-white/20 rotate-135 absolute" />
                  
                  {/* Inner golden shield */}
                  <div className="w-12 h-12 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center shadow-md z-10">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  </div>
                </div>

                {/* Text Labels along wedges */}
                <div className="absolute inset-0 text-[8px] font-black text-white font-mono pointer-events-none">
                  <span className="absolute top-3 left-1/2 transform -translate-x-1/2">10 Coins</span>
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90">Free Delivery</span>
                  <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 rotate-180">50 Coins</span>
                  <span className="absolute left-1 top-1/2 transform -translate-y-1/2 -rotate-90">Free Dessert</span>
                </div>
              </div>

              {/* Output result */}
              {spinCompleted && spinPrize && (
                <div className="mt-4 p-2.5 rounded-xl text-center bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-black animate-bounce">
                  🎉 Award Unlocked: {spinPrize}!
                </div>
              )}
            </div>

            <button
              onClick={handleSpinWheel}
              disabled={isSpinning || hasSpunToday}
              className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                hasSpunToday
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/15 cursor-pointer hover:scale-101 active:scale-99'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>{isSpinning ? 'CALIBRATING WHEEL...' : hasSpunToday ? 'ALREADY SPUN TODAY' : 'SPIN THE CULINARY WHEEL'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Quests Dashboard and Trophy Room */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-black tracking-tight">Active Foodie Quests & Badges</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quests.map((q) => {
            const isCompleted = q.progress >= q.target;
            const progressPercent = Math.min(100, Math.round((q.progress / q.target) * 100));
            return (
              <div key={q.id} className={subCardClass}>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black">{q.title}</span>
                      {isCompleted && (
                        <span className="text-[9px] font-mono font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md uppercase shrink-0">
                          COMPLETED
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-1 leading-snug font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{q.desc}</p>
                    
                    {/* Progress slider bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400 mb-1">
                        <span>Progress: {q.progress}/{q.target}</span>
                        <span>{progressPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-500" 
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Reward indicator */}
                  <div className="text-right shrink-0 flex flex-col items-end justify-between h-full gap-2">
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-mono font-black text-orange-500 bg-orange-500/5 px-2 py-0.5 rounded-md border border-orange-500/10">
                        +{q.reward} Coins
                      </span>
                      <span className="text-[9px] text-slate-400 mt-1 font-mono font-semibold">Bounty</span>
                    </div>

                    <div className={`text-[10px] font-extrabold px-2 py-1 rounded-xl flex items-center gap-1 ${
                      isCompleted 
                        ? 'bg-amber-500/15 text-amber-500 border border-amber-500/20' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}>
                      <span>{q.badge}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
