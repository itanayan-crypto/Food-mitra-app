import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, ChefHat, HeartPulse, Landmark, Calendar, Truck, Sparkles, 
  ArrowLeft, Share2, Plus, Trash2, Check, Send, ShoppingBag, 
  MapPin, Clock, Search, ShieldCheck, Flame, Zap,
  Gift, Ticket, Copy, Award, TrendingUp, UserPlus
} from 'lucide-react';
import { MenuItem, Restaurant } from '../types';
import FoodieGamification from './FoodieGamification';
import MoodAgent from './MoodAgent';
import SpinWheel from './SpinWheel';

// EventSource needs a full URL (it can't go through the axios instance), so
// mirror the same base-URL resolution App.tsx already uses for /sync/events.
const GROUP_ORDER_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ServiceViewsProps {
  view: string;
  onBackToHome: () => void;
  onAddToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  theme: 'light' | 'dark' | 'warm';
  restaurants: Restaurant[];
  rewardPoints: number;
  setRewardPoints: React.Dispatch<React.SetStateAction<number>>;
  feelingInput?: string;
  setFeelingInput?: (val: string) => void;
  dietPreference?: string;
  setDietPreference?: (val: string) => void;
  maxCalories?: string;
  setMaxCalories?: (val: string) => void;
  onGenerateMoodPlate?: () => void;
  isGeneratingMoodPlate?: boolean;
  moodResult?: any;
  onAddRecommendedToCart?: (rec: any) => void;
  onSelectRestaurant?: (restId: string) => void;
  onShowToast?: (msg: string) => void;
}

export default function ServiceViews({
  view,
  onBackToHome,
  onAddToCart,
  theme,
  restaurants,
  rewardPoints,
  setRewardPoints,
  feelingInput = '',
  setFeelingInput = () => {},
  dietPreference = 'Any Diet',
  setDietPreference = () => {},
  maxCalories = '',
  setMaxCalories = () => {},
  onGenerateMoodPlate = () => {},
  isGeneratingMoodPlate = false,
  moodResult = null,
  onAddRecommendedToCart = () => {},
  onSelectRestaurant = () => {},
  onShowToast = () => {}
}: ServiceViewsProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // Base card and button styles matching active theme
  const containerClass = `w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8 rounded-3xl border ${
    isDark 
      ? 'bg-slate-900 border-slate-800 text-white' 
      : isWarm 
        ? 'bg-[#fffdf7] border-[#fef3c7] text-[#451a03]' 
        : 'bg-white border-slate-100 text-slate-800'
  }`;

  const subCardClass = `p-5 rounded-2xl border transition-all ${
    isDark 
      ? 'bg-slate-850/50 border-slate-800 hover:border-slate-750' 
      : isWarm 
        ? 'bg-[#fdfbf3] border-amber-200/40 hover:border-amber-200/80' 
        : 'bg-slate-50 border-slate-100 hover:border-slate-150'
  }`;

  // Helper to get back header
  const renderHeader = (title: string, subtitle: string, icon: React.ReactNode) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/20">
      <div className="flex items-start gap-3">
        <div className="p-3 bg-orange-500/10 text-orange-500 rounded-2xl shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
            {title}
          </h2>
          <p className={`text-xs sm:text-sm font-semibold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {subtitle}
          </p>
        </div>
      </div>
      <button
        onClick={onBackToHome}
        className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer hover:scale-102 active:scale-98 ${
          isDark 
            ? 'bg-slate-850 border-slate-750 text-slate-200 hover:bg-slate-800' 
            : isWarm 
              ? 'bg-[#fefaf0] border-[#fef3c7] text-[#451a03] hover:bg-[#fdf4e3]' 
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
        }`}
      >
        <ArrowLeft className="w-4 h-4 text-orange-500" />
        <span>Exit Service Page</span>
      </button>
    </div>
  );

  const sharedProps = {
    view,
    onBackToHome,
    onAddToCart,
    theme,
    restaurants,
    rewardPoints,
    setRewardPoints,
    feelingInput,
    setFeelingInput,
    dietPreference,
    setDietPreference,
    maxCalories,
    setMaxCalories,
    onGenerateMoodPlate,
    isGeneratingMoodPlate,
    moodResult,
    onAddRecommendedToCart,
    onSelectRestaurant,
    onShowToast,
    isDark,
    isWarm,
    containerClass,
    subCardClass,
    renderHeader
  };

  switch(view) {
    case 'mood-recommendation':
      return <MoodRecommendationView {...sharedProps} />;
    case 'rewards-points':
    case 'spin-wheel':
    case 'gamification':
    case 'lucky-wheel':
    case 'spin':
    case 'rewards':
      return <RewardsView {...sharedProps} />;
    case 'coupons-offers':
      return <CouponsView {...sharedProps} />;
    case 'refer-earn':
      return <ReferralsView {...sharedProps} />;
    case 'group-ordering':
      return <GroupOrderingView {...sharedProps} />;
    case 'homemade-tiffin':
      return <HomemadeTiffinView {...sharedProps} />;
    case 'smart-health-filter':
      return <SmartHealthFilterView {...sharedProps} />;
    case 'catering-services':
      return <CateringView {...sharedProps} />;
    case 'smart-subscription':
      return <SmartSubscriptionView {...sharedProps} />;
    case 'hyperlocal-delivery':
      return <HyperlocalDeliveryView {...sharedProps} />;
    default:
      return (
        <div className={containerClass}>
          {renderHeader("Under Construction", "Service page detail is being curated.", <Zap className="w-6 h-6" />)}
          <p className="text-xs text-slate-500">Please choose an active service from the sidebar.</p>
        </div>
      );
  }
}

// ==========================================
// INDIVIDUAL VIEW COMPONENTS FOR SANITIZED STATE
// ==========================================

function GroupOrderingView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  restaurants,
  onShowToast
}: any) {
  const [room, setRoom] = useState<any>(null); // full room snapshot from backend
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [myMemberId, setMyMemberId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [restaurantPickerOpen, setRestaurantPickerOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinNameInput, setJoinNameInput] = useState('');
  const [showJoinForm, setShowJoinForm] = useState(false);

  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState<'link' | 'code' | null>(null);
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);
  const [basketTab, setBasketTab] = useState<'mine' | 'group'>('mine');
  const [addItemsOpen, setAddItemsOpen] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [lastPaymentMethod, setLastPaymentMethod] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const isLoggedIn = !!localStorage.getItem('fm_access_token');
  const myUser = (() => {
    try {
      const raw = localStorage.getItem('fm_logged_in_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  // Restore an in-progress room from this tab (host or joined member)
  useEffect(() => {
    const savedRoomCode = sessionStorage.getItem('fm_group_room_code');
    const savedMemberToken = sessionStorage.getItem('fm_group_member_token');
    const savedMemberId = sessionStorage.getItem('fm_group_member_id');
    if (savedRoomCode && savedRoomCode !== 'undefined' && savedRoomCode !== 'null') {
      setMemberToken(savedMemberToken || null);
      setMyMemberId(savedMemberId || null);
      fetchRoom(savedRoomCode);
    } else if (savedRoomCode) {
      sessionStorage.removeItem('fm_group_room_code');
    }
  }, []);

  // Live updates: subscribe to the room's SSE stream instead of polling.
  // prevSnapshotRef holds a lightweight fingerprint of the last room we
  // rendered so we can diff against each new snapshot and only toast on
  // genuine changes (new member, item count change, payment settled) —
  // never on the very first snapshot we see for a given room.
  const prevSnapshotRef = useRef<{ roomCode: string; members: Record<string, number> } | null>(null);

  function applyRoomSnapshot(next: any, { isFirstForRoom = false }: { isFirstForRoom?: boolean } = {}) {
    const prev = prevSnapshotRef.current;
    const nextMemberMap: Record<string, number> = {};
    (next.members || []).forEach((m: any) => {
      nextMemberMap[m.id] = m.itemCount || 0;
    });

    if (!isFirstForRoom && prev && prev.roomCode === next.roomCode) {
      // New members who weren't in the previous snapshot.
      (next.members || []).forEach((m: any) => {
        if (!(m.id in prev.members) && m.id !== myMemberId) {
          onShowToast(`👋 ${m.name} joined the room`);
        }
      });
      // Members who left.
      Object.keys(prev.members).forEach((id) => {
        const stillHere = (next.members || []).some((m: any) => m.id === id);
        if (!stillHere && id !== myMemberId) {
          const name = (prev as any).names?.[id];
          onShowToast(name ? `🚪 ${name} left the room` : 'A member left the room');
        }
      });
      // Members whose item count went up.
      (next.members || []).forEach((m: any) => {
        const prevCount = prev.members[m.id];
        if (typeof prevCount === 'number' && m.itemCount > prevCount && m.id !== myMemberId) {
          onShowToast(`🛒 ${m.name} added ${m.itemCount - prevCount} item${m.itemCount - prevCount !== 1 ? 's' : ''}`);
        }
      });
    }

    const names: Record<string, string> = {};
    (next.members || []).forEach((m: any) => { names[m.id] = m.name; });
    prevSnapshotRef.current = { roomCode: next.roomCode, members: nextMemberMap, names } as any;
    setRoom(next);
  }

  useEffect(() => {
    if (!room?.roomCode || room.status === 'CHECKED_OUT' || room.status === 'CANCELLED') return;

    const es = new EventSource(`${GROUP_ORDER_API_URL}/group-orders/${room.roomCode}/stream`);
    let first = true;

    const handleSnapshot = (raw: string) => {
      try {
        const payload = JSON.parse(raw);
        const snapshot = payload?.data || payload;
        if (!snapshot?.roomCode) return;
        applyRoomSnapshot(snapshot, { isFirstForRoom: first });
        first = false;
      } catch {
        // ignore malformed frames
      }
    };

    es.addEventListener('sync_initial', (evt: any) => handleSnapshot(evt.data));
    es.addEventListener('room_updated', (evt: any) => handleSnapshot(evt.data));
    es.addEventListener('checkout_complete', (evt: any) => {
      handleSnapshot(evt.data);
      onShowToast('🎉 The host has placed the group order!');
    });
    es.addEventListener('payment_updated', (evt: any) => {
      try {
        const info = JSON.parse(evt.data)?.data || JSON.parse(evt.data);
        if (info?.payerName) onShowToast(`💸 ${info.payerName} paid their share`);
      } catch {
        // ignore
      }
      // Payment status lives inside the room snapshot too — re-fetch once
      // so the payments list (and confirmed-order screen) stays accurate.
      fetchRoom(room.roomCode, true);
    });
    es.onerror = () => {
      // EventSource auto-reconnects on transient network errors; nothing
      // to do here beyond letting the browser retry.
    };

    return () => es.close();
  }, [room?.roomCode, room?.status]);

  async function fetchRoom(roomCode: string, silent = false) {
    if (!roomCode || roomCode === 'undefined' || roomCode === 'null') {
      sessionStorage.removeItem('fm_group_room_code');
      return;
    }
    if (!silent) setLoading(true);
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.get(`/group-orders/${roomCode}`);
      setRoom(res.data?.data || res.data);
      sessionStorage.setItem('fm_group_room_code', roomCode);
    } catch (e: any) {
      if (!silent) {
        setError(e?.response?.data?.message || 'Could not find that group order room.');
        sessionStorage.removeItem('fm_group_room_code');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }

  async function handleCreateRoom(restaurantId: string) {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post('/group-orders', { restaurantId });
      const data = res.data?.data || res.data;
      const groupOrder = data.groupOrder || data;
      const member = data.member || {};
      const roomCode = groupOrder.roomCode;
      if (!roomCode) throw new Error('The server did not return a group order room code.');
      sessionStorage.setItem('fm_group_room_code', roomCode);
      if (member.memberToken) sessionStorage.setItem('fm_group_member_token', member.memberToken);
      if (member.id) sessionStorage.setItem('fm_group_member_id', member.id);
      setMemberToken(member.memberToken || null);
      setMyMemberId(member.id || null);
      setRestaurantPickerOpen(false);
      await fetchRoom(roomCode);
      onShowToast('Group order room created — share the link to invite friends!');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not start a group order right now.');
    } finally {
      setLoading(false);
    }
  }

  async function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    if (!isLoggedIn && !joinNameInput.trim()) {
      setError('Please enter your name to join as a guest.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const api = (await import('../api/axios')).default;
      const roomCode = joinCodeInput.trim().toUpperCase();
      const res = await api.post(`/group-orders/${roomCode}/join`, isLoggedIn ? {} : { guestName: joinNameInput.trim() });
      const data = res.data?.data || res.data;
      sessionStorage.setItem('fm_group_room_code', roomCode);
      if (data.memberToken) sessionStorage.setItem('fm_group_member_token', data.memberToken);
      if (data.id) sessionStorage.setItem('fm_group_member_id', data.id);
      setMemberToken(data.memberToken || null);
      setMyMemberId(data.id || null);
      setShowJoinForm(false);
      await fetchRoom(roomCode);
      onShowToast('Joined the group order!');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not join that room — check the code and try again.');
    } finally {
      setLoading(false);
    }
  }

  function memberHeaders() {
    return memberToken ? { headers: { 'x-member-token': memberToken } } : {};
  }

  async function handleAddItem(productId: string) {
    if (!room) return;
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/group-orders/${room.roomCode}/items`, { productId, quantity: 1 }, memberHeaders());
      setRoom(res.data?.data || res.data);
    } catch (e: any) {
      onShowToast(e?.response?.data?.message || 'Could not add that item.');
    }
  }

  async function handleChangeQty(itemId: string, quantity: number) {
    if (!room) return;
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.patch(`/group-orders/${room.roomCode}/items/${itemId}`, { quantity }, memberHeaders());
      setRoom(res.data?.data || res.data);
    } catch (e: any) {
      onShowToast(e?.response?.data?.message || 'Could not update that item.');
    }
  }

  async function handleLeaveRoom() {
    if (!room) return;
    try {
      const api = (await import('../api/axios')).default;
      await api.post(`/group-orders/${room.roomCode}/leave`, {}, memberHeaders());
    } catch {
      // ignore — we're leaving regardless
    }
    sessionStorage.removeItem('fm_group_room_code');
    sessionStorage.removeItem('fm_group_member_token');
    sessionStorage.removeItem('fm_group_member_id');
    setRoom(null);
    setMemberToken(null);
    setMyMemberId(null);
  }

  async function handleLockRoom() {
    if (!room) return;
    setLoading(true);
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/group-orders/${room.roomCode}/lock`);
      setRoom(res.data?.data || res.data);
      setConfirmLockOpen(false);
      onShowToast('Group order locked — no more items can be added.');
    } catch (e: any) {
      onShowToast(e?.response?.data?.message || 'Only the host can lock this room.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelRoom() {
    if (!room) return;
    setLoading(true);
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/group-orders/${room.roomCode}/cancel`);
      setRoom(res.data?.data || res.data);
      setConfirmCancelOpen(false);
      onShowToast('Group order cancelled.');
    } catch (e: any) {
      onShowToast(e?.response?.data?.message || 'Only the host can cancel this room.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckout(paymentMethod: string) {
    if (!room) return;
    setCheckoutSubmitting(true);
    setCheckoutError('');
    setLastPaymentMethod(paymentMethod);
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/group-orders/${room.roomCode}/checkout`, { paymentMethod });
      const data = res.data?.data || res.data;
      setConfirmedOrder(data);
      setCheckoutOpen(false);
      setCheckoutError('');
      sessionStorage.removeItem('fm_group_room_code');
      sessionStorage.removeItem('fm_group_member_token');
      sessionStorage.removeItem('fm_group_member_id');
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Checkout failed — please try again.';
      setCheckoutError(msg);
      onShowToast(msg);
    } finally {
      setCheckoutSubmitting(false);
    }
  }

  async function handlePayShare(paymentId: string) {
    if (!room?.roomCode) return;
    setPayingId(paymentId);
    try {
      const api = (await import('../api/axios')).default;
      const res = await api.post(`/group-orders/${room.roomCode}/payments/${paymentId}/pay`, {}, memberHeaders());
      const data = res.data?.data || res.data;
      // Reflect the paid status immediately in whichever screen is showing
      // this payment — the confirmed-order receipt (host) or the room
      // snapshot's payments array (everyone else).
      setConfirmedOrder((prev: any) => {
        if (!prev) return prev;
        const order = prev.order || prev;
        const payments = (prev.payments || order.payments || []).map((p: any) =>
          p.id === paymentId ? { ...p, status: data.payment?.paymentStatus || 'PAID', paymentStatus: data.payment?.paymentStatus || 'PAID' } : p
        );
        return { ...prev, payments };
      });
      setRoom((prev: any) => {
        if (!prev) return prev;
        const payments = (prev.payments || []).map((p: any) =>
          p.id === paymentId ? { ...p, paymentStatus: data.payment?.paymentStatus || 'PAID' } : p
        );
        return { ...prev, payments };
      });
      onShowToast('✅ Your share is marked as paid!');
    } catch (e: any) {
      onShowToast(e?.response?.data?.message || 'Could not process that payment — try again.');
    } finally {
      setPayingId(null);
    }
  }

  function resetToStart() {
    sessionStorage.removeItem('fm_group_room_code');
    sessionStorage.removeItem('fm_group_member_token');
    sessionStorage.removeItem('fm_group_member_id');
    setRoom(null);
    setConfirmedOrder(null);
    setMemberToken(null);
    setMyMemberId(null);
    setError('');
    setCheckoutError('');
  }

  const isHost = !!(room && myMemberId && room.hostCustomerId && room.members?.find((m: any) => m.id === myMemberId)?.role === 'HOST');
  const myMember = room?.members?.find((m: any) => m.id === myMemberId);
  const restaurant = room ? restaurants.find((r: any) => r.id === room.restaurantId) : null;
  const shareLink = room ? `${window.location.origin}${window.location.pathname}?joinGroup=${room.roomCode}` : '';

  // ---------- Order confirmed screen ----------
  if (confirmedOrder) {
    const order = confirmedOrder.order || confirmedOrder;
    const payments = confirmedOrder.payments || order.payments || [];
    return (
      <div className={containerClass}>
        {renderHeader('Group Order Confirmed', 'Your shared order has been placed', <Check className="w-6 h-6" />)}
        <div className="flex flex-col items-center text-center gap-2 max-w-md mx-auto">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-2">
            <Check className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold">🎉 Order #{order.id?.slice(-6)?.toUpperCase() || order.id}</h3>
          <p className="text-xs text-slate-500">{restaurant?.name || room?.restaurantName || 'Restaurant'} • Status: {order.status}</p>
        </div>
        <div className={subCardClass}>
          <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 mb-3">Group Payment</h4>
          <div className="flex flex-col gap-2">
            {payments.map((p: any, i: number) => {
              const status = p.status || p.paymentStatus;
              const isPaid = status === 'PAID' || status === 'COMPLETED';
              const isMine = !!myMember && p.payerName === myMember.name;
              return (
                <div key={p.id || i} className="flex items-center justify-between text-xs font-semibold gap-2">
                  <span>{p.payerName || p.name || 'Member'}</span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono font-bold">₹{p.amount}</span>
                    {isPaid ? (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-500">✅ Paid</span>
                    ) : isMine ? (
                      <button
                        onClick={() => handlePayShare(p.id)}
                        disabled={payingId === p.id}
                        className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-orange-500 hover:bg-orange-600 text-white cursor-pointer disabled:opacity-60"
                      >
                        {payingId === p.id ? 'Paying…' : 'Pay Now'}
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-500">⏳ Pending</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200/10 flex items-center justify-between">
            <span className="text-xs font-extrabold">Group Total</span>
            <span className="text-base font-black font-mono text-orange-500">₹{order.total}</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto w-full">
          <button
            onClick={resetToStart}
            className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl transition-all"
          >
            Start Another Group Order
          </button>
        </div>
      </div>
    );
  }

  // ---------- Checked out, but I'm not the host who triggered checkout ----------
  // (the host's flow goes through the confirmedOrder branch above; every
  // other member finds out via the SSE checkout_complete/room_updated
  // events, and needs their own place to see + pay their split.)
  if (room && room.status === 'CHECKED_OUT' && !confirmedOrder) {
    const roomPayments = room.payments || [];
    return (
      <div className={containerClass}>
        {renderHeader('Group Order Placed', restaurant?.name || room.restaurantName || 'The host checked out', <Check className="w-6 h-6" />)}
        <div className="flex flex-col items-center text-center gap-2 max-w-md mx-auto">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-2">
            <Check className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold">🎉 The host placed the group order!</h3>
          <p className="text-xs text-slate-500">{restaurant?.name || room.restaurantName || 'Restaurant'} • Room {room.roomCode}</p>
        </div>
        {roomPayments.length > 0 && (
          <div className={subCardClass}>
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 mb-3">Group Payment</h4>
            <div className="flex flex-col gap-2">
              {roomPayments.map((p: any) => {
                const isPaid = p.paymentStatus === 'PAID' || p.paymentStatus === 'COMPLETED';
                const isMine = !!myMember && p.payerName === myMember.name;
                return (
                  <div key={p.id} className="flex items-center justify-between text-xs font-semibold gap-2">
                    <span>{p.payerName}{isMine ? ' (You)' : ''}</span>
                    <span className="flex items-center gap-2">
                      <span className="font-mono font-bold">₹{p.amount}</span>
                      {isPaid ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-500">✅ Paid</span>
                      ) : isMine ? (
                        <button
                          onClick={() => handlePayShare(p.id)}
                          disabled={payingId === p.id}
                          className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-orange-500 hover:bg-orange-600 text-white cursor-pointer disabled:opacity-60"
                        >
                          {payingId === p.id ? 'Paying…' : 'Pay Now'}
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-500">⏳ Pending</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <button
          onClick={resetToStart}
          className="mt-2 w-full max-w-md mx-auto py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl transition-all"
        >
          Done
        </button>
      </div>
    );
  }

  // ---------- No room yet: start or join ----------
  if (!room) {
    return (
      <div className={containerClass}>
        {renderHeader('Group Ordering Platform', 'Coordinate collective meals, invite friends, and split the bill fairly', <Users className="w-6 h-6" />)}

        {error && (
          <div className="text-xs font-semibold text-red-500 bg-red-500/10 rounded-xl px-4 py-3">{error}</div>
        )}

        {!showJoinForm ? (
          <div className="flex flex-col items-center justify-center py-12 text-center max-w-xl mx-auto gap-6">
            <div className="w-16 h-16 bg-indigo-500/10 text-indigo-500 rounded-full flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Start or Join a Group Order</h3>
              <p className={`text-xs sm:text-sm mt-2 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Hosting a party, office lunch, or family dinner? Create a shared cart room for a restaurant.
                Anyone with the room code or link can add their own food, and everyone only pays for what they ordered.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={() => setRestaurantPickerOpen(true)}
                disabled={!isLoggedIn}
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-orange-500/15 cursor-pointer hover:scale-102 active:scale-98"
              >
                Start a Group Room
              </button>
              <button
                onClick={() => setShowJoinForm(true)}
                className={`px-6 py-3 font-extrabold text-sm rounded-xl border transition-all cursor-pointer hover:scale-102 active:scale-98 ${
                  isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                Join with a Room Code
              </button>
            </div>
            {!isLoggedIn && (
              <p className="text-[11px] font-semibold text-amber-500">Log in to host a group order — guests can still join an existing room.</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleJoinRoom} className="max-w-sm mx-auto w-full flex flex-col gap-3 py-6">
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Room Code</label>
            <input
              autoFocus
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="e.g. MITRA-PARTY-948"
              className={`px-3 py-2.5 text-sm font-mono rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-orange-500 ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}
            />
            {!isLoggedIn && (
              <>
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Your Name</label>
                <input
                  value={joinNameInput}
                  onChange={(e) => setJoinNameInput(e.target.value)}
                  placeholder="e.g. Rahul"
                  className={`px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-orange-500 ${
                    isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                  }`}
                />
              </>
            )}
            <div className="flex gap-2 mt-2">
              <button type="button" onClick={() => setShowJoinForm(false)} className="flex-1 py-2.5 text-xs font-bold rounded-xl border border-slate-200/20">
                Back
              </button>
              <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl disabled:opacity-60">
                {loading ? 'Joining…' : 'Join Room'}
              </button>
            </div>
          </form>
        )}

        {/* Restaurant picker modal */}
        {restaurantPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setRestaurantPickerOpen(false)} />
            <div className={`relative max-w-md w-full max-h-[80vh] overflow-y-auto p-6 rounded-3xl shadow-xl z-10 ${
              isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
            }`}>
              <h4 className="text-base font-extrabold mb-4">Choose a Restaurant</h4>
              <div className="flex flex-col gap-2">
                {restaurants.map((r: any) => (
                  <button
                    key={r.id}
                    onClick={() => handleCreateRoom(r.id)}
                    disabled={loading}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 ${
                      isDark ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <img src={r.image} alt={r.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{r.name}</span>
                      <span className="text-[10px] text-slate-500">{r.cuisine} • ⭐ {r.rating}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- Active room ----------
  const activeMembers = (room.members || []).filter((m: any) => !m.leftAt);
  const groupSubtotal = room.subtotal ?? activeMembers.reduce((s: number, m: any) => s + (m.subtotal || 0), 0);
  const isLocked = room.status === 'LOCKED' || room.status === 'CHECKED_OUT';

  return (
    <div className={containerClass}>
      {renderHeader('Group Ordering Platform', restaurant?.name || room.restaurantName || 'Shared cart room', <Users className="w-6 h-6" />)}

      {/* Restaurant strip */}
      {restaurant && (
        <div className={`flex items-center gap-3 -mt-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          <img src={restaurant.image} alt={restaurant.name} className="w-10 h-10 rounded-xl object-cover" />
          <div className="flex flex-col">
            <span className="text-sm font-extrabold">🍽️ {restaurant.name}</span>
            <span className="text-[11px] font-semibold">⭐ {restaurant.rating} · {restaurant.deliveryTime}-{restaurant.deliveryTime + 10} min</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: room + members */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className={subCardClass}>
            <div className="flex items-center justify-between gap-4 mb-2 flex-wrap">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono font-bold text-indigo-500 uppercase">
                  {room.status === 'LOCKED' ? '🔒 Order Locked' : room.status === 'CHECKED_OUT' ? 'Checked Out' : 'Active Room'}
                </span>
                <h3 className="text-base font-extrabold font-mono tracking-wider">ROOM: {room.roomCode}</h3>
              </div>
              <button
                onClick={() => setShareOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-transform hover:scale-102"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Invite Friends</span>
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              👥 {activeMembers.length} member{activeMembers.length !== 1 ? 's' : ''} joined · {activeMembers.filter((m: any) => m.itemCount > 0).length} have added items
            </p>
          </div>

          {/* Members panel */}
          <div className={subCardClass}>
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 mb-4">Group Members</h4>
            {activeMembers.length === 0 ? (
              <p className="text-xs text-slate-500">👥 Waiting for your friends — share the room link to start ordering together.</p>
            ) : (
              <div className="flex flex-col gap-1">
                {activeMembers.map((member: any) => (
                  <div key={member.id} className="border-b border-slate-200/10 last:border-b-0">
                    <button
                      onClick={() => setExpandedMemberId(expandedMemberId === member.id ? null : member.id)}
                      className="w-full flex items-center justify-between py-3 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-500 text-white font-black text-xs flex items-center justify-center">
                          {member.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold">{member.name}{member.role === 'HOST' ? ' — Host' : ''}</span>
                          <span className="text-[10px] font-mono font-medium text-slate-400">
                            {member.itemCount} item{member.itemCount !== 1 ? 's' : ''} · ₹{member.subtotal}
                          </span>
                        </div>
                      </div>
                      <span className="text-slate-400">{expandedMemberId === member.id ? '▲' : '▼'}</span>
                    </button>
                    {expandedMemberId === member.id && (
                      <div className="pb-3 pl-10 flex flex-col gap-1.5">
                        {member.items.length === 0 ? (
                          <span className="text-[11px] text-slate-400">No items added yet</span>
                        ) : (
                          member.items.map((it: any) => (
                            <div key={it.id} className="flex items-center justify-between text-[11px] font-semibold">
                              <span>{it.name} × {it.quantity}</span>
                              <span className="font-mono">₹{it.subtotal}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isLocked && myMemberId && (
              <button
                onClick={() => setAddItemsOpen(true)}
                className="w-full mt-4 py-2.5 border-2 border-dashed border-orange-500/40 text-orange-500 font-extrabold text-xs rounded-xl transition-all hover:bg-orange-500/5 cursor-pointer"
              >
                + Add Items
              </button>
            )}
          </div>

          {/* Host controls */}
          {isHost && (
            <div className={subCardClass}>
              <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500 mb-3">Host Controls</h4>
              <div className="flex flex-wrap gap-2">
                {!isLocked && (
                  <button onClick={() => setConfirmLockOpen(true)} className="px-3 py-2 bg-indigo-500/10 text-indigo-500 rounded-xl text-xs font-bold cursor-pointer">
                    🔒 Lock Group Order
                  </button>
                )}
                {room.status !== 'CHECKED_OUT' && (
                  <button onClick={() => setConfirmCancelOpen(true)} className="px-3 py-2 bg-red-500/10 text-red-500 rounded-xl text-xs font-bold cursor-pointer">
                    ❌ Cancel Group Order
                  </button>
                )}
              </div>
            </div>
          )}

          {!isHost && myMemberId && room.status !== 'CHECKED_OUT' && (
            <button onClick={handleLeaveRoom} className="text-xs font-bold text-slate-500 hover:text-red-500 self-start cursor-pointer">
              🚪 Leave Group
            </button>
          )}
        </div>

        {/* Right: My Basket / Group Basket + checkout */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className={`${subCardClass} bg-indigo-500/5 border-indigo-500/10`}>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setBasketTab('mine')}
                className={`flex-1 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  basketTab === 'mine' ? 'bg-orange-500 text-white' : isDark ? 'bg-slate-800 text-slate-300' : 'bg-white text-slate-600'
                }`}
              >
                My Basket
              </button>
              <button
                onClick={() => setBasketTab('group')}
                className={`flex-1 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  basketTab === 'group' ? 'bg-orange-500 text-white' : isDark ? 'bg-slate-800 text-slate-300' : 'bg-white text-slate-600'
                }`}
              >
                Group Basket
              </button>
            </div>

            {basketTab === 'mine' ? (
              <div className="flex flex-col gap-3">
                {!myMember || myMember.items.length === 0 ? (
                  <p className="text-xs text-slate-500">You haven't added any items yet.</p>
                ) : (
                  myMember.items.map((it: any) => (
                    <div key={it.id} className="flex items-center justify-between text-xs font-semibold">
                      <span>{it.name}</span>
                      <div className="flex items-center gap-2">
                        {!isLocked && (
                          <>
                            <button onClick={() => handleChangeQty(it.id, it.quantity - 1)} className="w-6 h-6 rounded border border-slate-200/20 cursor-pointer">-</button>
                            <span className="font-mono w-4 text-center">{it.quantity}</span>
                            <button onClick={() => handleChangeQty(it.id, it.quantity + 1)} className="w-6 h-6 rounded border border-slate-200/20 cursor-pointer">+</button>
                          </>
                        )}
                        <span className="font-mono w-12 text-right">₹{it.subtotal}</span>
                      </div>
                    </div>
                  ))
                )}
                {myMember && myMember.items.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/10 flex items-center justify-between text-xs font-extrabold">
                    <span>Your Subtotal</span>
                    <span className="font-mono text-orange-500">₹{myMember.subtotal}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {activeMembers.map((m: any) => (
                  <div key={m.id} className="flex items-center justify-between text-xs font-semibold">
                    <span>{m.name}</span>
                    <span className="font-mono">₹{m.subtotal}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-200/10 flex items-center justify-between text-xs font-extrabold">
                  <span>Group Total</span>
                  <span className="font-mono text-orange-500">₹{groupSubtotal}</span>
                </div>
              </div>
            )}
          </div>

          {isHost && (
            <button
              onClick={() => { setCheckoutError(''); setCheckoutOpen(true); }}
              disabled={!isLocked || activeMembers.every((m: any) => m.itemCount === 0)}
              className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-xl shadow-xs transition-transform hover:scale-102"
            >
              {isLocked ? 'Proceed to Split Checkout' : 'Lock the order first to check out'}
            </button>
          )}
        </div>
      </div>

      {/* Add items modal */}
      {addItemsOpen && restaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setAddItemsOpen(false)} />
          <div className={`relative max-w-md w-full max-h-[80vh] overflow-y-auto p-6 rounded-3xl shadow-xl z-10 ${
            isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
          }`}>
            <h4 className="text-base font-extrabold mb-4">{restaurant.name} — Menu</h4>
            <div className="flex flex-col gap-2">
              {(restaurant.menu || []).map((item: any) => (
                <div key={item.id} className={`flex items-center justify-between p-3 rounded-xl border ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold">{item.name}</span>
                    <span className="text-[10px] text-slate-500">₹{item.price}</span>
                  </div>
                  <button
                    onClick={() => handleAddItem(item.id)}
                    className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShareOpen(false)} />
          <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl z-10 ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'}`}>
            <h4 className="text-base font-extrabold mb-4">Invite Friends</h4>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Room Code</label>
            <div className="flex items-center gap-2 mt-1 mb-4">
              <span className="flex-1 px-3 py-2 text-sm font-mono rounded-xl border border-slate-200/20">{room.roomCode}</span>
              <button
                onClick={() => { navigator.clipboard.writeText(room.roomCode); setShareCopied('code'); setTimeout(() => setShareCopied(null), 1500); }}
                className="p-2 bg-slate-800 text-white rounded-xl cursor-pointer"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Invite Link</label>
            <div className="flex items-center gap-2 mt-1 mb-4">
              <span className="flex-1 px-3 py-2 text-[11px] font-mono rounded-xl border border-slate-200/20 truncate">{shareLink}</span>
              <button
                onClick={() => { navigator.clipboard.writeText(shareLink); setShareCopied('link'); setTimeout(() => setShareCopied(null), 1500); }}
                className="p-2 bg-slate-800 text-white rounded-xl cursor-pointer"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            {shareCopied && <p className="text-[11px] font-bold text-emerald-500 mb-2">{shareCopied === 'code' ? 'Room code copied!' : 'Link copied!'}</p>}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Join my FoodMitra group order! Room code: ${room.roomCode} — ${shareLink}`)}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition-all"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Lock confirmation */}
      {confirmLockOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setConfirmLockOpen(false)} />
          <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl text-center z-10 ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'}`}>
            <h4 className="text-base font-extrabold mb-2">Lock Group Order?</h4>
            <p className="text-xs text-slate-500 mb-5">Once locked, members cannot add or modify items.</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmLockOpen(false)} className="flex-1 py-2.5 text-xs font-bold rounded-xl border border-slate-200/20 cursor-pointer">Cancel</button>
              <button onClick={handleLockRoom} disabled={loading} className="flex-1 py-2.5 bg-indigo-500 text-white font-extrabold text-xs rounded-xl cursor-pointer disabled:opacity-60">Lock Order</button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel confirmation */}
      {confirmCancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setConfirmCancelOpen(false)} />
          <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl text-center z-10 ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'}`}>
            <h4 className="text-base font-extrabold mb-2">Cancel Group Order?</h4>
            <p className="text-xs text-slate-500 mb-5">This ends the session for everyone in the room. This can't be undone.</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmCancelOpen(false)} className="flex-1 py-2.5 text-xs font-bold rounded-xl border border-slate-200/20 cursor-pointer">Keep Room</button>
              <button onClick={handleCancelRoom} disabled={loading} className="flex-1 py-2.5 bg-red-500 text-white font-extrabold text-xs rounded-xl cursor-pointer disabled:opacity-60">Cancel Order</button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => !checkoutSubmitting && setCheckoutOpen(false)} />
          <div className={`relative max-w-sm w-full max-h-[85vh] overflow-y-auto p-6 rounded-3xl shadow-xl z-10 ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'}`}>
            <h4 className="text-base font-extrabold mb-4">Group Order Summary</h4>
            <div className="flex flex-col gap-2 text-xs font-semibold mb-4">
              {activeMembers.map((m: any) => (
                <div key={m.id} className="flex items-center justify-between">
                  <span>{m.name}</span>
                  <span className="font-mono">₹{m.subtotal}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-200/10 flex items-center justify-between font-extrabold">
                <span>Food Subtotal</span>
                <span className="font-mono">₹{groupSubtotal}</span>
              </div>
              <p className="text-[10px] text-slate-400 -mt-1">Delivery, GST &amp; service charge are calculated by the server and split proportionally to what each member ordered — shown on your receipt after checkout.</p>
            </div>
            <p className="text-[11px] font-semibold text-slate-500 mb-4">Payment method:</p>
            {checkoutError && (
              <div className="mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold flex flex-col gap-2">
                <span>{checkoutError}</span>
                {lastPaymentMethod && (
                  <button
                    onClick={() => handleCheckout(lastPaymentMethod)}
                    disabled={checkoutSubmitting}
                    className="self-start px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-[11px] font-black cursor-pointer disabled:opacity-60"
                  >
                    {checkoutSubmitting ? 'Retrying…' : `Retry with ${lastPaymentMethod}`}
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-col gap-2">
              {['UPI', 'CARD', 'WALLET', 'COD'].map((method) => (
                <button
                  key={method}
                  onClick={() => handleCheckout(method)}
                  disabled={checkoutSubmitting}
                  className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                >
                  {checkoutSubmitting ? 'Placing order…' : `Pay with ${method}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

  // 2. Homemade Food & Tiffin Support Page
function HomemadeTiffinView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  onShowToast
}: any) {
    const [tiffinSubscribed, setTiffinSubscribed] = useState<string | null>(null);
    const [activeDays, setActiveDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

    const tiffinKitchens = [
      {
        id: 'kitchen-1',
        name: "Shree Ganesh Homemade Kitchens",
        chef: "Chef Vandana Pathak",
        desc: "Nagpur's high-rating homemade thalis. 100% pure vegetarian, standard low-oil recipe with organic grains.",
        rating: 4.9,
        deliveryTime: '20-30',
        price: 90,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80',
        specialty: 'Pure Veg Standard Lunch'
      },
      {
        id: 'kitchen-2',
        name: "Saoji Aunty Homemade Tiffin",
        chef: "Chef Rekha Gawande",
        desc: "Authentic, robust spice profiles for lovers of Nagpur Saoji style. High proteins, extremely hearty.",
        rating: 4.8,
        deliveryTime: '25-35',
        price: 120,
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80',
        specialty: 'Spicy Saoji Non-Veg & Veg Thali'
      },
      {
        id: 'kitchen-3',
        name: "Arogya Nutri-Diet Tiffin",
        chef: "Nutritionist Prerna Deshpande",
        desc: "Calorie conscious. High fibers, multigrain rotis, fresh sprouts salad, balanced proteins, and seasonal pulses.",
        rating: 4.7,
        deliveryTime: '30-40',
        price: 150,
        image: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=400&q=80',
        specialty: 'High Protein Healthy Diet'
      }
    ];

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const toggleDay = (day: string) => {
      if (activeDays.includes(day)) {
        setActiveDays(activeDays.filter(d => d !== day));
      } else {
        setActiveDays([...activeDays, day]);
      }
    };

    return (
      <div className={containerClass}>
        {renderHeader("Homemade & Tiffin Support", "Nutritious daily meals prepared by local Nagpur home cooks on a recurring calendar", <ChefHat className="w-6 h-6" />)}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Calendar Selector */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className={subCardClass}>
              <h3 className="text-base font-extrabold mb-2">Configure Your Weekly Delivery Days</h3>
              <p className="text-xs font-medium text-slate-500 mb-4">
                Want to skip weekends or pause delivery on Wednesdays? Toggle the active days in the scheduling grid below. Your subscription updates automatically.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {days.map(day => {
                  const isActive = activeDays.includes(day);
                  return (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-orange-500 border-orange-600 text-white shadow-xs'
                          : isDark
                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {day} {isActive ? '✓' : '✖'}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 text-[10px] font-mono text-slate-400 font-semibold uppercase flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-orange-500 animate-spin" style={{ animationDuration: '4s' }} />
                <span>Active Plan: {activeDays.length} Deliveries Per Week (Lunch slot, 12:30 PM - 1:30 PM)</span>
              </div>
            </div>

            {/* List of home kitchens */}
            <div className="flex flex-col gap-4">
              <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
                Nagpur Certified Home Chefs
              </h4>

              {tiffinKitchens.map((k) => (
                <div key={k.id} className={`${subCardClass} flex flex-col md:flex-row gap-5 items-start md:items-center`}>
                  <img
                    src={k.image}
                    alt={k.name}
                    className="w-full md:w-32 h-28 object-cover rounded-xl border border-slate-200/10"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-extrabold leading-snug">{k.name}</h4>
                      <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        ⭐ {k.rating}
                      </span>
                    </div>
                    <span className="text-[10px] text-orange-500 font-mono font-bold uppercase mt-0.5">{k.chef}</span>
                    <p className={`text-xs mt-2 font-medium line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {k.desc}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-[10px] font-mono font-bold text-slate-400">
                      <span>🍽️ Specialty: {k.specialty}</span>
                      <span>•</span>
                      <span>₹{k.price} per thali</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setTiffinSubscribed(k.name);
                    }}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-transform hover:scale-102 active:scale-98 self-stretch md:self-auto text-center"
                  >
                    Subscribe Plan
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right side helper info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={`${subCardClass} bg-orange-500/5 border-orange-500/10 flex flex-col gap-4`}>
              <h4 className="text-xs font-mono font-black text-orange-500 tracking-wider uppercase">How It Works</h4>
              
              <div className="flex flex-col gap-3">
                <div className="flex gap-2.5 items-start">
                  <span className="text-xs font-mono font-bold bg-orange-500 text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span>
                  <p className="text-xs font-semibold text-slate-500">Choose a local home chef and select your active delivery days.</p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="text-xs font-mono font-bold bg-orange-500 text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span>
                  <p className="text-xs font-semibold text-slate-500">Subscribers save up to 25% compared to regular ordering.</p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="text-xs font-mono font-bold bg-orange-500 text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0">3</span>
                  <p className="text-xs font-semibold text-slate-500">Modify, pause, or swap recipes by 10 AM on active days.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Modal */}
        {tiffinSubscribed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setTiffinSubscribed(null)} />
            <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl text-center z-10 ${
              isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
            }`}>
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-extrabold">Tiffin Plan Subscribed!</h4>
              <p className="text-xs text-slate-500 mt-2">
                Your Nagpur Tiffin subscription with <span className="font-extrabold text-orange-500">"{tiffinSubscribed}"</span> has been created successfully. Deliveries start tomorrow at 12:30 PM!
              </p>
              <button
                onClick={() => setTiffinSubscribed(null)}
                className="mt-5 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Close and Return
              </button>
            </div>
          </div>
        )}
      </div>
    );
}

  // 3. Smart Health Food Filter Page
function SmartHealthFilterView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  restaurants,
  onAddToCart,
  onShowToast
}: any) {
    const [calorieLimit, setCalorieLimit] = useState(600);
    const [proteinGoal, setProteinGoal] = useState(25);
    const [activeDiet, setActiveDiet] = useState('Any');

    const diets = ['Any', 'Keto', 'Vegan', 'Low Carb', 'High Protein', 'Gluten Free'];

    // Simulated healthy items from Nagpur restaurants
    const healthDishes = [
      {
        id: 'h-1',
        name: "Organic Oats & Sprouted Chickpea Salad",
        restaurant: "Arogya Diet Kitchen",
        calories: 320,
        protein: 18,
        carbs: 45,
        fats: 8,
        price: 160,
        isVeg: true,
        diet: 'Vegan',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'h-2',
        name: "Avocado Keto Paneer Tikka",
        restaurant: "Peshwai Royal Flavors",
        calories: 450,
        protein: 26,
        carbs: 8,
        fats: 35,
        price: 240,
        isVeg: true,
        diet: 'Keto',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'h-3',
        name: "Seared Lemon Grilled Tofu & Steamed Broccoli",
        restaurant: "Urban Organic Hub",
        calories: 290,
        protein: 22,
        carbs: 12,
        fats: 11,
        price: 210,
        isVeg: true,
        diet: 'Low Carb',
        image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'h-4',
        name: "Premium Egg White Saoji Wrap",
        restaurant: "Saoji Aunty Homemade Tiffin",
        calories: 380,
        protein: 30,
        carbs: 22,
        fats: 14,
        price: 180,
        isVeg: false,
        diet: 'High Protein',
        image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f0f?auto=format&fit=crop&w=200&q=80'
      }
    ];

    // Filter items based on active controls
    const filteredDishes = healthDishes.filter(dish => {
      const matchesDiet = activeDiet === 'Any' || dish.diet === activeDiet;
      const matchesCalories = dish.calories <= calorieLimit;
      const matchesProtein = dish.protein >= proteinGoal;
      return matchesDiet && matchesCalories && matchesProtein;
    });

    return (
      <div className={containerClass}>
        {renderHeader("Smart Health Food Filter", "Filter meals by calorie ceilings, protein targets, and allergy profiles", <HeartPulse className="w-6 h-6" />)}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls section */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={subCardClass}>
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-orange-500 mb-4">
                Define Health Targets
              </h3>

              {/* Diet selector */}
              <div className="flex flex-col gap-2 mb-4">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Dietary Category:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {diets.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setActiveDiet(d)}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        activeDiet === d
                          ? 'bg-orange-500 border-orange-600 text-white'
                          : isDark
                            ? 'bg-slate-800 border-slate-750 text-slate-300'
                            : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calorie slider */}
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span>Max Calories:</span>
                  <span className="font-mono text-orange-500">{calorieLimit} kcal</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="1000"
                  step="50"
                  value={calorieLimit}
                  onChange={(e) => setCalorieLimit(Number(e.target.value))}
                  className="w-full accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                />
              </div>

              {/* Protein slider */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span>Minimum Protein:</span>
                  <span className="font-mono text-orange-500">{proteinGoal} g</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="50"
                  step="5"
                  value={proteinGoal}
                  onChange={(e) => setProteinGoal(Number(e.target.value))}
                  className="w-full accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Matches Section */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
              Dishes meeting nutritional goals ({filteredDishes.length})
            </h4>

            {filteredDishes.length === 0 ? (
              <div className={`${subCardClass} text-center py-12`}>
                <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">No matching macro formulas</p>
                <p className="text-xs text-slate-500 mt-1">Try raising calorie limits or lowering protein targets.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredDishes.map(dish => (
                  <div key={dish.id} className={`${subCardClass} flex flex-col justify-between h-full`}>
                    <div className="flex gap-3">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-16 h-16 object-cover rounded-xl shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-3 h-3 border rounded-xs flex items-center justify-center p-0.5 shrink-0 ${
                            dish.isVeg ? 'border-emerald-500' : 'border-red-500'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${
                              dish.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                            }`} />
                          </span>
                          <span className="text-[10px] font-mono font-bold text-orange-500 uppercase">{dish.diet}</span>
                        </div>
                        <h4 className="text-xs font-black truncate mt-1">{dish.name}</h4>
                        <span className="text-[9px] font-mono text-slate-400 font-bold mt-0.5">{dish.restaurant}</span>
                      </div>
                    </div>

                    <div className="bg-slate-500/5 p-2.5 rounded-xl mt-4 grid grid-cols-3 gap-2 text-center text-[10px] font-mono font-bold">
                      <div className="flex flex-col">
                        <span className="text-slate-400 text-[8px] uppercase">Calories</span>
                        <span className="text-orange-500">{dish.calories} kcal</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-slate-400 text-[8px] uppercase">Protein</span>
                        <span className="text-emerald-500">{dish.protein}g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-slate-400 text-[8px] uppercase">Carbs/Fats</span>
                        <span>{dish.carbs}g/{dish.fats}g</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onAddToCart(
                          { id: dish.id, name: dish.name, price: dish.price, description: 'Healthy macro item', category: 'Healthy', calories: dish.calories, rating: 4.8, isVeg: dish.isVeg, image: dish.image },
                          'health-restaurant',
                          dish.restaurant
                        );
                      }}
                      className="w-full mt-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-transform hover:scale-101"
                    >
                      Add Healthy Meal (₹{dish.price})
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
}

  // 4. Catering Services Page
function CateringView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader
}: any) {
    const [guests, setGuests] = useState(50);
    const [eventType, setEventType] = useState('Birthday Party');
    const [selectedStarters, setSelectedStarters] = useState<string[]>([]);
    const [selectedMains, setSelectedMains] = useState<string[]>([]);
    const [cateringSubmitted, setCateringSubmitted] = useState(false);

    const eventTypes = ['Corporate Lunch', 'Wedding Reception', 'Birthday Party', 'Kitty Party', 'Home Gathering'];

    const starters = [
      { name: 'Veg Harabhara Kabab', price: 60 },
      { name: 'Paneer Malai Tikka', price: 90 },
      { name: 'Nagpur Spicy Saoji Samosa', price: 50 },
      { name: 'Crispy Corn Salt & Pepper', price: 70 }
    ];

    const mains = [
      { name: 'Special Shahi Paneer Butter Masala', price: 120 },
      { name: 'Traditional Nagpur Dal Tadka & Jeera Rice', price: 80 },
      { name: 'Gourmet Veg Biryani with Raita', price: 110 },
      { name: 'Butter Tandoori Roti Basket', price: 40 }
    ];

    const handleToggleStarter = (name: string) => {
      setSelectedStarters(prev => 
        prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
      );
    };

    const handleToggleMain = (name: string) => {
      setSelectedMains(prev => 
        prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
      );
    };

    const calculateCostPerPlate = () => {
      let cost = 150; // Base buffet cost
      selectedStarters.forEach(name => {
        const item = starters.find(s => s.name === name);
        if (item) cost += item.price;
      });
      selectedMains.forEach(name => {
        const item = mains.find(m => m.name === name);
        if (item) cost += item.price;
      });
      return cost;
    };

    const costPerPlate = calculateCostPerPlate();
    const totalCateringCost = costPerPlate * guests;

    return (
      <div className={containerClass}>
        {renderHeader("Gourmet Catering Services", "Curate tailored menus and live counters for events in Nagpur", <Landmark className="w-6 h-6" />)}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Menu & Details panel */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className={subCardClass}>
              <h3 className="text-base font-extrabold mb-3">Event Parameters</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Event Type */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Occasion Type:</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className={`px-3 py-2 text-xs rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-orange-500 ${
                      isDark ? 'bg-slate-800 border-slate-750 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    {eventTypes.map(et => <option key={et} value={et}>{et}</option>)}
                  </select>
                </div>

                {/* Guest Slider */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span>Expected Guests:</span>
                    <span className="font-mono text-orange-500 font-extrabold">{guests} people</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="500"
                    step="5"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Menu Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Starters */}
              <div className={subCardClass}>
                <h4 className="text-xs font-mono font-black text-orange-500 tracking-wider uppercase mb-3">Select Starters</h4>
                <div className="flex flex-col gap-2.5">
                  {starters.map(s => {
                    const isSelected = selectedStarters.includes(s.name);
                    return (
                      <button
                        key={s.name}
                        onClick={() => handleToggleStarter(s.name)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-orange-500/10 border-orange-500 text-orange-600'
                            : isDark
                              ? 'bg-slate-800/40 border-slate-750 text-slate-300 hover:bg-slate-800'
                              : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{s.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">+₹{s.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mains */}
              <div className={subCardClass}>
                <h4 className="text-xs font-mono font-black text-orange-500 tracking-wider uppercase mb-3">Select Main Courses</h4>
                <div className="flex flex-col gap-2.5">
                  {mains.map(m => {
                    const isSelected = selectedMains.includes(m.name);
                    return (
                      <button
                        key={m.name}
                        onClick={() => handleToggleMain(m.name)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-orange-500/10 border-orange-500 text-orange-600'
                            : isDark
                              ? 'bg-slate-800/40 border-slate-750 text-slate-300 hover:bg-slate-800'
                              : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{m.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">+₹{m.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Quotation Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={`${subCardClass} bg-orange-500/5 border-orange-500/10`}>
              <h4 className="text-xs font-mono font-black text-orange-500 tracking-wider uppercase mb-4">Live Quote Calculator</h4>
              
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Occasion:</span>
                  <span className="text-slate-600 dark:text-slate-300">{eventType}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Plates / Guests count:</span>
                  <span className="font-mono">{guests}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Base Buffet Buffet:</span>
                  <span className="font-mono">₹150 / plate</span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Starters/Mains addon:</span>
                  <span className="font-mono text-emerald-500">+₹{costPerPlate - 150} / plate</span>
                </div>

                <div className="pt-3.5 border-t border-slate-200/10 flex items-center justify-between text-xs font-extrabold">
                  <span>Price per Plate:</span>
                  <span className="text-sm font-bold font-mono text-orange-500">₹{costPerPlate}</span>
                </div>

                <div className="pt-3.5 border-t border-slate-200/20 flex items-center justify-between text-sm font-black">
                  <span>ESTIMATED TOTAL BILL:</span>
                  <span className="text-xl font-black font-mono text-orange-500">₹{totalCateringCost}</span>
                </div>

                <button
                  onClick={() => setCateringSubmitted(true)}
                  className="w-full mt-4 py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-transform hover:scale-102 cursor-pointer uppercase tracking-wider"
                >
                  Request Call & Book Date
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Catering request modal */}
        {cateringSubmitted && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setCateringSubmitted(false)} />
            <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl text-center z-10 ${
              isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
            }`}>
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-extrabold">Catering Proposal Sent!</h4>
              <p className="text-xs text-slate-500 mt-2">
                Your menu estimate of <span className="font-black text-orange-500">₹{totalCateringCost}</span> for {guests} guests has been submitted. Our Nagpur event coordinator will contact you shortly with food sampling options.
              </p>
              <button
                onClick={() => setCateringSubmitted(false)}
                className="mt-5 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    );
}

  // 5. Smart Subscription Page
function SmartSubscriptionView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader
}: any) {
    const [subSuccess, setSubSuccess] = useState<string | null>(null);
    const [customPlanSuccess, setCustomPlanSuccess] = useState<any | null>(null);

    // Custom Plan Customizer States
    const [customCategory, setCustomCategory] = useState('Breakfast');
    const [customDays, setCustomDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    const [customTime, setCustomTime] = useState('8:30 AM');
    const [customSelectedItems, setCustomSelectedItems] = useState<string[]>([]);

    const subscriptionItems = [
      {
        id: 'sub-1',
        name: "Morning Premium Filter Coffee",
        description: "Freshly brewed South Indian filter coffee delivered straight to your desk/door step at 8:30 AM daily.",
        interval: "Daily",
        price: 250,
        frequency: "Monthly (30 cups)",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: 'sub-2',
        name: "Evening Nagpur Cutting Chai & Samosa",
        description: "A perfect 4:30 PM office pick-me-up. Hot spiced ginger tea served in premium clay pots with standard Nagpur potato samosas.",
        interval: "Daily",
        price: 350,
        frequency: "Monthly (30 slots)",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: 'sub-3',
        name: "Weekly Premium Fruit Basket",
        description: "A curated assortment of imported and fresh local fruits (apples, oranges, bananas, kiwi, grapes) cleaned and sliced.",
        interval: "Weekly",
        price: 499,
        frequency: "Monthly (4 robust baskets)",
        image: "https://images.unsplash.com/photo-1519996521430-02b798c1d881?auto=format&fit=crop&w=400&q=80"
      }
    ];

    const customCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Beverages'];

    const customItemsPool: Record<string, { name: string, price: number }[]> = {
      Breakfast: [
        { name: 'Nagpur Tarri Poha & Jalebi', price: 45 },
        { name: 'Spicy Misal Pav Combo', price: 65 },
        { name: 'Idli Sambhar & Chutney (3 pcs)', price: 50 },
        { name: 'Sabu Vada with Sweet Curd', price: 55 }
      ],
      Lunch: [
        { name: 'Standard Nagpur Veg Thali', price: 110 },
        { name: 'Saoji Special Thali (Veg/Paneer)', price: 150 },
        { name: 'Mini Roti-Sabji Tiffin Pack', price: 80 }
      ],
      Dinner: [
        { name: 'Nagpur Dal Fry & Jeera Rice Combo', price: 95 },
        { name: 'Premium Punjabi Dinner Thali', price: 160 },
        { name: 'Saoji Mutton Thali (Robust Spices)', price: 220 }
      ],
      Snacks: [
        { name: 'Nagpur Samosa Tarri Plate', price: 35 },
        { name: 'Fresh Crispy Kanda Bhaji', price: 40 },
        { name: 'Aloo Bonda Plate', price: 35 },
        { name: 'Paneer Pakoda Basket', price: 75 }
      ],
      Beverages: [
        { name: 'Nagpur Cutting Ginger Chai', price: 20 },
        { name: 'Premium South Indian Filter Coffee', price: 30 },
        { name: 'Fresh Sweet Lime Juice (Specialty)', price: 60 }
      ]
    };

    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const timeSlots = ['8:00 AM', '12:30 PM', '4:30 PM', '8:30 PM'];

    const toggleCustomDay = (day: string) => {
      if (customDays.includes(day)) {
        setCustomDays(customDays.filter(d => d !== day));
      } else {
        setCustomDays([...customDays, day]);
      }
    };

    const toggleCustomItem = (itemName: string) => {
      if (customSelectedItems.includes(itemName)) {
        setCustomSelectedItems(customSelectedItems.filter(item => item !== itemName));
      } else {
        setCustomSelectedItems([...customSelectedItems, itemName]);
      }
    };

    // Calculations for custom plan
    const selectedItemsDetails = customSelectedItems.map(name => {
      const allItems = Object.values(customItemsPool).flat();
      return allItems.find(i => i.name === name);
    }).filter(Boolean) as { name: string, price: number }[];

    const costPerDelivery = selectedItemsDetails.reduce((sum, item) => sum + item.price, 0);
    const deliveriesPerMonth = customDays.length * 4;
    const customSubtotal = costPerDelivery * deliveriesPerMonth;
    const customDiscount = Math.round(customSubtotal * 0.15);
    const customFinalPrice = Math.max(0, customSubtotal - customDiscount);

    return (
      <div className={containerClass}>
        {renderHeader("Smart Subscriptions", "Setup recurring delivery slots for your daily coffee, office tea, and organic fruits", <Calendar className="w-6 h-6" />)}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Presets */}
            <div className="flex flex-col gap-3">
              <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">Available Nagpur Subscription Bundles</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {subscriptionItems.map(item => (
                  <div key={item.id} className={`${subCardClass} flex flex-col justify-between h-full`}>
                    <div>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-36 object-cover rounded-xl mb-3 border border-slate-200/10"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-black leading-snug">{item.name}</h4>
                        <span className="bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase shrink-0">
                          {item.interval}
                        </span>
                      </div>
                      <p className={`text-[11px] mt-2 leading-relaxed font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-200/10 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">Frequency</span>
                        <span className="text-[11px] font-bold">{item.frequency}</span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">Total Price</span>
                        <span className="text-xs font-black text-orange-500">₹{item.price} / Month</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSubSuccess(item.name)}
                      className="w-full mt-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-transform hover:scale-101"
                    >
                      Activate Subscription
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Customizer Panel */}
            <div className={`${subCardClass} border-2 border-dashed border-orange-500/30 bg-orange-500/[0.01]`}>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-orange-500 shrink-0" />
                <h3 className="text-base font-extrabold">🎨 Design Your Custom Subscription Plan</h3>
              </div>
              <p className="text-xs font-semibold text-slate-500 mb-5">
                Don't like our preset bundles? Personalize every single aspect! Select your favorite dishes, frequency, and custom time slot below.
              </p>

              {/* Step 1: Category */}
              <div className="mb-5">
                <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-wider block mb-2.5">
                  Step 1: Choose Meal Category
                </span>
                <div className="flex flex-wrap gap-2">
                  {customCategories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCustomCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        customCategory === cat
                          ? 'bg-orange-500 border-orange-600 text-white shadow-xs'
                          : isDark
                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Select Items */}
              <div className="mb-5">
                <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-wider block mb-2.5">
                  Step 2: Choose Your Nagpur Items
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {customItemsPool[customCategory].map(item => {
                    const isSelected = customSelectedItems.includes(item.name);
                    return (
                      <button
                        key={item.name}
                        onClick={() => toggleCustomItem(item.name)}
                        className={`w-full p-3 rounded-xl border text-left text-xs font-extrabold flex justify-between items-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-orange-500/10 border-orange-500 text-orange-500'
                            : isDark
                              ? 'bg-slate-800/40 border-slate-750 text-slate-300 hover:bg-slate-800'
                              : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 text-[10px] font-black ${
                            isSelected ? 'bg-orange-500 border-orange-600 text-white' : 'border-slate-300'
                          }`}>
                            {isSelected && '✓'}
                          </span>
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">₹{item.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Select Days */}
              <div className="mb-5">
                <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-wider block mb-2.5">
                  Step 3: Select Recurring Days
                </span>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(day => {
                    const isActive = customDays.includes(day);
                    return (
                      <button
                        key={day}
                        onClick={() => toggleCustomDay(day)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-orange-500 border-orange-600 text-white'
                            : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {day} {isActive ? '✓' : '✖'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Time Slot */}
              <div className="mb-6">
                <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-wider block mb-2.5">
                  Step 4: Pick Preferred Delivery Time Slot
                </span>
                <div className="flex flex-wrap gap-3">
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      onClick={() => setCustomTime(time)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                        customTime === time
                          ? 'bg-orange-500 border-orange-600 text-white'
                          : isDark
                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                            : 'bg-white border-slate-150 text-slate-600'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{time}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Quote display */}
              <div className="p-4 rounded-2xl bg-orange-500/[0.04] border border-orange-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="text-xs font-mono font-black text-orange-500 uppercase tracking-wider">Estimated Monthly Quote</h4>
                  <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                    {customSelectedItems.length || 0} selected items • {customDays.length} deliveries/week ({deliveriesPerMonth} times/month)
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold line-through text-slate-400">₹{customSubtotal}</span>
                    <span className="text-lg font-black text-orange-500 font-mono">₹{customFinalPrice}</span>
                  </div>
                  <span className="text-[9px] bg-emerald-500/15 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold uppercase">
                    Saved 15% (₹{customDiscount})
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (customSelectedItems.length === 0) {
                    alert("Please select at least one Nagpur item for your custom subscription!");
                    return;
                  }
                  setCustomPlanSuccess({
                    items: customSelectedItems,
                    days: customDays,
                    time: customTime,
                    finalPrice: customFinalPrice
                  });
                }}
                className="w-full mt-4 py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-transform hover:scale-102 active:scale-98 cursor-pointer uppercase tracking-wider"
              >
                Activate Custom Plan
              </button>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={`${subCardClass} bg-amber-500/5 border-amber-500/10 flex flex-col gap-3.5`}>
              <h4 className="text-xs font-mono font-black text-amber-500 tracking-wider uppercase">Active Subscriptions</h4>
              <p className="text-xs font-semibold text-slate-500">
                You currently do not have any active subscription logs. Activate a morning filter coffee plan, chai box, or design your own customized plan to lock-in flat discounts.
              </p>
            </div>
          </div>
        </div>

        {/* Subscription confirmation modal */}
        {subSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setSubSuccess(null)} />
            <div className={`relative max-w-sm w-full p-6 rounded-3xl shadow-xl text-center z-10 ${
              isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
            }`}>
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-extrabold">Subscription Active!</h4>
              <p className="text-xs text-slate-500 mt-2">
                Your monthly plan for <span className="font-extrabold text-orange-500">"{subSuccess}"</span> has been scheduled successfully. You save 15% automatically on this daily recurring cycle.
              </p>
              <button
                onClick={() => setSubSuccess(null)}
                className="mt-5 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Custom Subscription confirmation modal */}
        {customPlanSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setCustomPlanSuccess(null)} />
            <div className={`relative max-w-md w-full p-6 rounded-3xl shadow-xl text-center z-10 ${
              isDark ? 'bg-slate-900 border border-slate-800' : 'bg-white border'
            }`}>
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-extrabold">Custom Plan Activated!</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Your customized food subscription has been scheduled successfully!
              </p>
              
              <div className="my-4 p-4 rounded-2xl bg-orange-500/5 text-left flex flex-col gap-2.5 text-xs">
                <div>
                  <span className="font-bold text-slate-400 font-mono text-[9px] uppercase">Selected Dishes:</span>
                  <p className="font-extrabold text-slate-700 dark:text-slate-200">{customPlanSuccess.items.join(', ')}</p>
                </div>
                <div className="flex justify-between">
                  <div>
                    <span className="font-bold text-slate-400 font-mono text-[9px] uppercase">Time:</span>
                    <p className="font-extrabold text-slate-700 dark:text-slate-200">{customPlanSuccess.time}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-400 font-mono text-[9px] uppercase">Days:</span>
                    <p className="font-extrabold text-slate-700 dark:text-slate-200">{customPlanSuccess.days.join(', ')}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200/20 flex justify-between items-center">
                  <span className="font-bold text-slate-400 font-mono text-[9px] uppercase">Monthly Total Price:</span>
                  <span className="font-black text-orange-500 text-sm">₹{customPlanSuccess.finalPrice}</span>
                </div>
              </div>

              <button
                onClick={() => setCustomPlanSuccess(null)}
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    );
}

  // 6. Hyperlocal Rapid Delivery Page
function HyperlocalDeliveryView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  onShowToast
}: any) {
    const [pincodeFrom, setPincodeFrom] = useState('440010');
    const [pincodeTo, setPincodeTo] = useState('440022');
    const [estimatedTime, setEstimatedTime] = useState<number | null>(null);
    const [activeRiders, setActiveRiders] = useState([
      { id: 'rider-1', name: 'Arjun Mandavi', location: 'Dharampeth', speed: '32 km/h', orders: 1 },
      { id: 'rider-2', name: 'Roshan Wankhede', location: 'Pratap Nagar', speed: '28 km/h', orders: 0 },
      { id: 'rider-3', name: 'Vicky Meshram', location: 'Sadar', speed: '35 km/h', orders: 2 }
    ]);

    const handleCalculateSpeed = (e: React.FormEvent) => {
      e.preventDefault();
      const codeFrom = parseInt(pincodeFrom.trim()) || 440010;
      const codeTo = parseInt(pincodeTo.trim()) || 440022;
      const diff = Math.abs(codeFrom - codeTo) % 15;
      const finalTime = 12 + diff;
      setEstimatedTime(finalTime);
      onShowToast(`Speed estimated: ${finalTime} mins!`);
    };

    return (
      <div className={containerClass}>
        {renderHeader("Hyperlocal Rapid Delivery", "Nagpur local flash courier speed maps, driver availability, and priority lanes", <Truck className="w-6 h-6" />)}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quick Route Estimator */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className={subCardClass}>
              <h3 className="text-base font-extrabold mb-2">FoodMitra Flash Courier Estimate</h3>
              <p className="text-xs font-medium text-slate-500 mb-4">
                Input your source and destination Nagpur pincodes to compute exact rapid courier routing speeds.
              </p>

              <form onSubmit={handleCalculateSpeed} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Pickup Area Code:</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pincodeFrom}
                      onChange={(e) => setPincodeFrom(e.target.value)}
                      className={`px-3 py-2 text-xs rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-orange-500 ${
                        isDark ? 'bg-slate-800 border-slate-750 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Delivery Area Code:</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pincodeTo}
                      onChange={(e) => setPincodeTo(e.target.value)}
                      className={`px-3 py-2 text-xs rounded-xl border focus:outline-hidden focus:ring-1 focus:ring-orange-500 ${
                        isDark ? 'bg-slate-800 border-slate-750 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-transform hover:scale-102"
                >
                  Estimate Delivery Slot
                </button>
              </form>

              {estimatedTime !== null && (
                <div className="mt-4 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center gap-3 animate-slide-down">
                  <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white shrink-0">
                    <Clock className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-wider">Estimation Result</h4>
                    <p className="text-xs font-semibold leading-relaxed mt-0.5">
                      Delivery between <span className="font-mono font-black">{pincodeFrom}</span> and <span className="font-mono font-black">{pincodeTo}</span> will take approximately <span className="text-orange-500 font-extrabold font-mono">{estimatedTime} mins</span> via priority Flash Lane!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Nagpur stats */}
            <div className={subCardClass}>
              <h4 className="text-xs font-mono font-black text-orange-500 tracking-wider uppercase mb-3">Nagpur Express Zones</h4>
              
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-slate-500/5 p-3 rounded-xl flex flex-col">
                  <span className="text-xs text-slate-400 font-semibold">Average delivery</span>
                  <span className="text-base font-black text-orange-500 mt-1">21 mins</span>
                </div>
                <div className="bg-slate-500/5 p-3 rounded-xl flex flex-col">
                  <span className="text-xs text-slate-400 font-semibold">Nagpur Active Couriers</span>
                  <span className="text-base font-black text-emerald-500 mt-1">42 riders</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live active riders */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">Live Nagpur Riders Tracker</h4>

            <div className="flex flex-col gap-3.5">
              {activeRiders.map(rider => (
                <div key={rider.id} className={`${subCardClass} flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-orange-500/10 text-orange-500 rounded-xl">
                      <Truck className="w-5 h-5 animate-bounce" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold">{rider.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">Positioning at Dharampeth Hub ({rider.location})</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-500 font-mono">{rider.speed}</span>
                    <p className="text-[9px] font-bold text-slate-400 mt-0.5">{rider.orders} active orders</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
}

function RewardsView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  rewardPoints,
  setRewardPoints,
  onShowToast,
  onAddToCart
}: any) {
    const rewardsList = [
      { id: 'v50', title: '₹50 Off Your Next Order', cost: 200, desc: 'Flat ₹50 discount valid on any culinary provider', code: 'MITRA50' },
      { id: 'fdel', title: 'Free Delivery Voucher', cost: 150, desc: 'Zero delivery fee on orders above ₹250', code: 'FREEDEL' },
      { id: 'v150', title: '₹150 Gourmet Feast Discount', cost: 500, desc: 'Flat ₹150 off on high-rated Premium restaurants', code: 'FEAST150' },
      { id: 'sweet', title: 'Free Hot Dessert Combo', cost: 300, desc: 'Unlocks a free Gulab Jamun/Ice Cream combo with your meal', code: 'SWEETMITRA' },
      { id: 'gold', title: '3-Month Mitra Gold VIP Pass', cost: 1000, desc: 'Get free delivery and 1.5x coins on every single order', code: 'GOLDMITRA' },
    ];

    // Gamification state managers
    const [rewardToast, setRewardToast] = useState<string | null>(null);
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [wonPrize, setWonPrize] = useState<{ text: string; type: string; code?: string; amount?: number } | null>(null);
    const [showPrizeModal, setShowPrizeModal] = useState(false);

    // Foodie Quests State
    const [questsList, setQuestsList] = useState([
      { id: 'checkin', name: 'Daily Foodie Check-In', reward: 15, status: 'claimable', desc: 'Secure daily engagement allowance', progress: '1/1' },
      { id: 'mood', name: 'Try Mood Recommendations', reward: 30, status: 'in-progress', desc: 'Query AI filter for culinary match', progress: '0/1' },
      { id: 'spin', name: 'Spin the Lucky Wheel', reward: 20, status: 'in-progress', desc: 'Participate in the Wheel of Fortune', progress: '0/1' },
      { id: 'review', name: 'Submit Culinary Review', reward: 40, status: 'claimable', desc: 'Rate your previous Nagpur dining experience', progress: '1/1' }
    ]);

    // 8 Segments for our Lucky Spin Wheel
    const spinSlices = [
      { text: '₹50 Off Coupon', type: 'coupon', code: 'SPIN50_OFF', color: '#f97316' },
      { text: '+20 Mitra Coins', type: 'coins', amount: 20, color: '#f59e0b' },
      { text: 'Free Sweet Combo', type: 'coupon', code: 'SPIN_SWEET', color: '#10b981' },
      { text: 'No Prize (Ouch!)', type: 'none', color: '#374151' },
      { text: 'Free Delivery', type: 'coupon', code: 'SPIN_DELIV', color: '#ea580c' },
      { text: '+100 Coins!', type: 'coins', amount: 100, color: '#eab308' },
      { text: 'Nagpur Tarri Dip', type: 'coupon', code: 'SPIN_TARRI', color: '#f43f5e' },
      { text: 'VIP Gold Pass', type: 'coupon', code: 'SPIN_VIP', color: '#4f46e5' },
    ];

    const handleSpinWheel = () => {
      if (isSpinning) return;
      if (rewardPoints < 50) {
        setRewardToast('Error: You need at least 50 Mitra Coins to spin the Lucky Wheel!');
        setTimeout(() => setRewardToast(null), 4000);
        return;
      }

      // Deduct 50 coins entry cost
      setRewardPoints((prev: number) => prev - 50);
      setIsSpinning(true);

      // Spin at least 5 complete rotations + random offset
      const segmentDegrees = 45; // 360 / 8 segments
      const extraRotations = 1440; // 4 full loops
      const randomSegment = Math.floor(Math.random() * 8);
      
      // Calculate precise rotation degrees so the pointer at 0 degrees aligns correctly with segment
      // Segment index starts from 0 (at the top: 0 to 45 deg, etc)
      // To get target segment under top pointer, we need corresponding angle
      const targetDegrees = extraRotations + (randomSegment * segmentDegrees) + 22.5; // Center of segment
      
      const newRotation = rotation + targetDegrees;
      setRotation(newRotation);

      // Complete spin after 3.5 seconds
      setTimeout(() => {
        setIsSpinning(false);
        
        // Find which index actually lands under top pointer
        const finalNormalizedAngle = (360 - (newRotation % 360)) % 360;
        const winningIndex = Math.floor(finalNormalizedAngle / 45);
        const prize = spinSlices[winningIndex];
        
        setWonPrize(prize);
        setShowPrizeModal(true);

        // Process prize delivery
        if (prize.type === 'coins' && prize.amount) {
          setRewardPoints((prev: number) => prev + prize.amount);
        } else if (prize.type === 'coupon' && prize.code) {
          const saved = localStorage.getItem('unlocked_coupons');
          const list = saved ? JSON.parse(saved) : [];
          if (!list.includes(prize.code)) {
            list.push(prize.code);
            localStorage.setItem('unlocked_coupons', JSON.stringify(list));
          }
        }

        // Auto-complete the "Spin the Wheel" quest if not done
        setQuestsList(prev =>
          prev.map(q => q.id === 'spin' ? { ...q, status: 'claimable', progress: '1/1' } : q)
        );

      }, 3500);
    };

    const handleClaimQuest = (id: string, reward: number, name: string) => {
      setRewardPoints((prev: number) => prev + reward);
      setQuestsList(prev =>
        prev.map(q => q.id === id ? { ...q, status: 'claimed' } : q)
      );
      setRewardToast(`gained +${reward} Mitra Coins for completing the daily challenge: ${name}!`);
      setTimeout(() => setRewardToast(null), 5000);
    };

    const handleRedeem = (id: string, cost: number, title: string, code: string) => {
      if (rewardPoints >= cost) {
        setRewardPoints((prev: number) => prev - cost);
        // Save coupon code in localStorage list of user unlocked coupons
        const saved = localStorage.getItem('unlocked_coupons');
        const list = saved ? JSON.parse(saved) : [];
        if (!list.includes(code)) {
          list.push(code);
          localStorage.setItem('unlocked_coupons', JSON.stringify(list));
        }
        setRewardToast(`Success! Redeemed ${title}. Coupon code "${code}" is saved in your Coupons folder!`);
        setTimeout(() => setRewardToast(null), 6000);
      } else {
        setRewardToast(`Error: Insufficient points! You need ${cost - rewardPoints} more Mitra Coins.`);
        setTimeout(() => setRewardToast(null), 4000);
      }
    };

    return (
      <div className={containerClass}>
        {renderHeader("Mitra Coins & Rewards", "Spend your loyalty coins on premium food vouchers & gourmet memberships", <Gift className="w-6 h-6 text-amber-500" />)}

        {/* Balance Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex flex-col justify-between relative overflow-hidden shadow-lg">
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-y-4 translate-x-4">
              <Gift className="w-64 h-64" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black tracking-widest bg-white/20 px-2.5 py-1 rounded-full uppercase">Loyalty Coins Balance</span>
              <div className="flex items-baseline gap-2 mt-4">
                <span className="text-4xl font-black tracking-tight">{rewardPoints}</span>
                <span className="text-sm font-bold opacity-90">Mitra Coins</span>
              </div>
              <p className="text-xs mt-2 opacity-80 max-w-md">1 Coin = ₹1 value. Claim delicious rewards, free desserts, and express deliveries instantly.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-[10px] font-mono">
              <span className="bg-black/20 px-2 py-1 rounded-md">Status: Active Premium</span>
              <span className="bg-black/20 px-2 py-1 rounded-md">1.2x Multiplier Enabled</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-mono font-black tracking-widest text-orange-500 uppercase">Earn Extra Points</span>
              <h4 className="text-base font-bold mt-1">Want more free food?</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-medium">Refer your foodie squad or write verified reviews for restaurant orders to earn high coins payouts.</p>
            </div>
            <button 
              onClick={() => {
                // Switch parent route inline via button
                onAddToCart(
                  { id: 'fakes', name: 'Points Accelerator Pack', price: 0, category: 'Loyalty', description: 'Referral action accelerator', rating: 5, isVeg: true, image: '', calories: 0 },
                  'accelerator',
                  'Loyalty Center'
                );
              }}
              className="mt-4 w-full py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Accelerate Earnings
            </button>
          </div>
        </div>

        {rewardToast && (
          <div className={`p-4 rounded-xl text-xs font-bold border transition-all ${
            rewardToast.startsWith('Error') 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
          }`}>
            {rewardToast}
          </div>
        )}

        {/* Lucky Spin Wheel Game & Daily Quests (Bento Container Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-4">
          
          {/* Wheel of Fortune section */}
          <div id="spin-wheel-section" className="lg:col-span-5 scroll-mt-24">
            <SpinWheel
              userCoins={rewardPoints}
              costPerSpin={50}
              theme={theme}
              onSpinComplete={(slice) => {
                setRewardToast(`🎉 Won ${slice.text}! Reward recorded.`);
                if (slice.type === 'coins' && slice.reward > 0) {
                  setRewardPoints((prev: number) => prev + slice.reward);
                }
              }}
            />
          </div>

          {/* Daily Challenges and Quest Tracker */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex justify-between items-end w-full">
              <div>
                <h3 className="text-base font-black tracking-tight flex items-center gap-2">
                  <span>🏆</span>
                  <span>Daily Foodie Quests</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">Complete tasks to farm bonus coins today</p>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded-full border border-emerald-500/10 animate-pulse">
                Refreshes Daily
              </span>
            </div>

            {/* Quests Lists */}
            <div className="flex flex-col gap-3">
              {questsList.map((quest) => (
                <div 
                  key={quest.id} 
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                    quest.status === 'claimed' 
                      ? 'opacity-65 bg-slate-50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800' 
                      : quest.status === 'claimable'
                        ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                        : 'border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="text-lg mt-0.5 select-none">{quest.status === 'claimed' ? '✅' : '🎯'}</span>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black truncate">{quest.name}</span>
                        <span className={`text-[9px] font-mono font-extrabold px-1.5 py-0.25 rounded-md ${
                          quest.status === 'claimed'
                            ? 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                            : quest.status === 'claimable'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                        }`}>
                          {quest.progress}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">{quest.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono font-black text-amber-500 shrink-0">+{quest.reward} 🪙</span>
                    {quest.status === 'claimed' ? (
                      <span className="text-[10px] font-black uppercase text-slate-400 py-1 px-3 bg-slate-100 dark:bg-slate-800 rounded-xl select-none">
                        Claimed
                      </span>
                    ) : quest.status === 'claimable' ? (
                      <button
                        onClick={() => handleClaimQuest(quest.id, quest.reward, quest.name)}
                        className="py-1.5 px-4 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white rounded-xl text-[10px] font-black cursor-pointer shadow-md shadow-emerald-500/10 transition-all uppercase"
                      >
                        Claim Reward
                      </button>
                    ) : (
                      <span className="text-[10px] font-black uppercase text-slate-400 py-1.5 px-3 bg-slate-50 dark:bg-slate-900 rounded-xl select-none">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Prize Wheel Success Overlay Modal */}
        {showPrizeModal && wonPrize && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
            <div className={`relative max-w-sm w-full rounded-3xl p-6 text-center border-2 flex flex-col items-center gap-5 shadow-2xl ${
              isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-amber-150 text-slate-800'
            }`}>
              <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg animate-bounce text-3xl">
                🎁
              </div>

              <div>
                <span className="text-[9px] font-mono font-black text-orange-500 uppercase tracking-widest block">
                  Flavor Wheel Prize Won
                </span>
                <h3 className="text-xl font-black tracking-tight mt-1">Gourmet Luck Manifested!</h3>
                <p className="text-sm font-black text-orange-500 mt-3 bg-orange-500/5 py-3 px-6 rounded-2xl border border-orange-500/10 inline-block">
                  {wonPrize.text}
                </p>
                <p className="text-xs text-slate-400 mt-4 leading-relaxed px-2">
                  {wonPrize.type === 'coins' 
                    ? `We added ${wonPrize.amount} Mitra Coins directly to your loyalty wallet balance!`
                    : `Your coupon code is fully unlocked! Redeem code "${wonPrize.code}" at checkout to grab free chef specials.`}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowPrizeModal(false);
                  setWonPrize(null);
                }}
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-xl text-xs font-black shadow-lg shadow-orange-500/25 cursor-pointer transition-all uppercase"
              >
                Claim Prize Voucher
              </button>
            </div>
          </div>
        )}

        {/* Reward Store Items */}
        <div className="flex flex-col gap-4">
          <h3 className="text-base font-black tracking-tight">Active Rewards Store</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rewardsList.map((reward) => {
              const hasEnough = rewardPoints >= reward.cost;
              return (
                <div key={reward.id} className={subCardClass}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black">{reward.title}</span>
                        <span className="text-[9px] font-mono font-black text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded-sm">
                          {reward.cost} Coins
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">{reward.desc}</p>
                    </div>
                    <button
                      disabled={!hasEnough}
                      onClick={() => handleRedeem(reward.id, reward.cost, reward.title, reward.code)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all shrink-0 ${
                        hasEnough
                          ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-xs'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {hasEnough ? 'Redeem Voucher' : 'Locked'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coin Earnings History */}
        <div className="flex flex-col gap-4">
          <h3 className="text-base font-black tracking-tight">Mitra Coins Ledger</h3>
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 font-mono font-black tracking-wider text-[10px] flex justify-between uppercase text-slate-500">
              <span>Transaction Detail</span>
              <span>Amount</span>
            </div>
            <div className="p-3.5 flex justify-between items-center bg-white dark:bg-slate-950/20">
              <div>
                <p className="font-extrabold">Referral Reward (Riya Sharma signed up)</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Jun 25, 2026 • ID: TXN983281</p>
              </div>
              <span className="font-mono font-black text-emerald-500">+500 Coins</span>
            </div>
            <div className="p-3.5 flex justify-between items-center bg-white dark:bg-slate-950/20">
              <div>
                <p className="font-extrabold">Deluxe Organic Tiffin cash rebate</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Jun 22, 2026 • ID: TXN981290</p>
              </div>
              <span className="font-mono font-black text-emerald-500">+120 Coins</span>
            </div>
            <div className="p-3.5 flex justify-between items-center bg-white dark:bg-slate-950/20">
              <div>
                <p className="font-extrabold">AI Mood-agent order bonus</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Jun 20, 2026 • ID: TXN972031</p>
              </div>
              <span className="font-mono font-black text-emerald-500">+100 Coins</span>
            </div>
            <div className="p-3.5 flex justify-between items-center bg-white dark:bg-slate-950/20">
              <div>
                <p className="font-extrabold">Redeemed Free Sweet Combo coupon</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Jun 18, 2026 • ID: TXN965412</p>
              </div>
              <span className="font-mono font-black text-rose-500">-300 Coins</span>
            </div>
          </div>
        </div>
      </div>
    );
}

function CouponsView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader,
  onShowToast
}: any) {
    const defaultPublicCoupons = [
      { code: 'WELCOME20', desc: 'Flat 20% Off on your first order ever with Mitra', tc: 'Valid once. Max discount ₹100' },
      { code: 'NAGPURSPECIAL', desc: 'Get free extra Tarri with any Saoji item order', tc: 'Valid across premium Nagpur partners' },
      { code: 'MIDNIGHTMUNCH', desc: 'Flat ₹60 off on orders made between 11 PM to 3 AM', tc: 'Valid on orders above ₹300' },
      { code: 'MITRAMEDIC', desc: 'Flat ₹100 cashback on Smart Health items & Diet sets', tc: 'Valid on health filter menus' },
    ];

    const [unlocked, setUnlocked] = useState<string[]>([]);
    const [couponInput, setCouponInput] = useState('');
    const [applyStatus, setApplyStatus] = useState<string | null>(null);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    useEffect(() => {
      const saved = localStorage.getItem('unlocked_coupons');
      if (saved) {
        setUnlocked(JSON.parse(saved));
      }
    }, []);

    const handleApplyCustom = () => {
      if (!couponInput.trim()) return;
      const allCodes = [...defaultPublicCoupons.map(c => c.code), ...unlocked, 'MITRA50', 'FREEDEL', 'FEAST150', 'SWEETMITRA', 'GOLDMITRA'];
      const matched = allCodes.includes(couponInput.trim().toUpperCase());
      if (matched) {
        setApplyStatus(`Success: Coupon "${couponInput.trim().toUpperCase()}" is active! This discount will apply automatically during your next basket checkout.`);
        setTimeout(() => setApplyStatus(null), 6000);
      } else {
        setApplyStatus('Error: Invalid promo code. Check spelling or claim active coupons in the Rewards Store.');
        setTimeout(() => setApplyStatus(null), 4000);
      }
    };

    const handleCopy = (code: string) => {
      navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    };

    return (
      <div className={containerClass}>
        {renderHeader("Coupons, Vouchers & Offers", "Apply discount promo codes or claim redeemed loyalty coupons", <Ticket className="w-6 h-6 text-orange-500" />)}

        {/* Custom Code Input */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
          <h3 className="text-sm font-black font-mono tracking-wider uppercase text-orange-500">Apply Promo Voucher</h3>
          <div className="flex gap-2.5">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="e.g. WELCOME20 or Enter Redeemed Voucher"
              className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono uppercase text-slate-800 dark:text-white"
            />
            <button
              onClick={handleApplyCustom}
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Apply Code
            </button>
          </div>
          {applyStatus && (
            <div className={`p-3 rounded-xl text-xs font-bold border ${
              applyStatus.startsWith('Error') 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
            }`}>
              {applyStatus}
            </div>
          )}
        </div>

        {/* My Unlocked Coupons */}
        {unlocked.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-black tracking-tight">My Redeemed Coupons (Unlocked via Mitra Coins)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unlocked.map((code) => (
                <div key={code} className="p-5 rounded-2xl border-2 border-dashed border-amber-500/40 bg-amber-500/5 flex justify-between items-center gap-3">
                  <div>
                    <span className="font-mono text-xs font-black text-amber-500 bg-amber-500/10 px-2 py-1 rounded-md">{code}</span>
                    <p className="text-xs font-bold mt-2">Active Redeemed Reward Coupon</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Unlocked via Coins. Valid for next order.</p>
                  </div>
                  <button
                    onClick={() => handleCopy(code)}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode === code ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Public Coupons */}
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-black tracking-tight">Active Platform Offers & Coupons</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {defaultPublicCoupons.map((coupon) => (
              <div key={coupon.code} className={subCardClass}>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="font-mono text-xs font-black text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-sm">{coupon.code}</span>
                    <p className="text-xs font-bold mt-2.5">{coupon.desc}</p>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">T&C: {coupon.tc}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(coupon.code)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode === coupon.code ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
}

function ReferralsView({
  theme,
  isDark,
  isWarm,
  containerClass,
  subCardClass,
  renderHeader
}: any) {
    const [invites, setInvites] = useState([
      { name: 'Riya Sharma', email: 'riya.sharma@gmail.com', status: 'Signed Up', reward: '+500 Coins', date: 'Jun 25, 2026' },
      { name: 'Amit Patel', email: 'amitpatel.99@yahoo.com', status: 'First Order Placed', reward: '+500 Coins', date: 'Jun 22, 2026' },
      { name: 'Sneha Rao', email: 'sneha_r@outlook.com', status: 'Invited (Pending)', reward: 'Pending', date: 'Jun 24, 2026' },
    ]);

    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteName, setInviteName] = useState('');
    const [inviteStatus, setInviteStatus] = useState<string | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);

    const handleSendInvite = () => {
      if (!inviteEmail || !inviteName) return;
      const newInvite = {
        name: inviteName,
        email: inviteEmail,
        status: 'Invited (Pending)',
        reward: 'Pending',
        date: 'Today'
      };
      setInvites(prev => [newInvite, ...prev]);
      setInviteStatus(`Success: Invitation link dispatched to ${inviteName} (${inviteEmail})! We'll award you 500 Coins once they join.`);
      setInviteName('');
      setInviteEmail('');
      setTimeout(() => setInviteStatus(null), 5000);
    };

    const handleCopyInviteLink = () => {
      navigator.clipboard.writeText('https://foodmitra.com/invite?code=MITRA7276');
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    };

    return (
      <div className={containerClass}>
        {renderHeader("Refer Friends, Earn Together", "Earn massive coin rewards by introducing your food-loving circle to FoodMitra", <Users className="w-6 h-6 text-indigo-500" />)}

        {/* Invite Header Poster */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-gradient-to-br from-indigo-900 to-indigo-950 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="flex flex-col gap-3 z-10">
            <span className="text-[10px] font-mono font-black tracking-widest bg-indigo-500/30 px-3 py-1 rounded-full uppercase w-max">Referral Program</span>
            <h2 className="text-2xl font-black tracking-tight leading-tight">Share the Joy of Food. Earn 500 Mitra Coins!</h2>
            <p className="text-xs opacity-85 leading-relaxed font-medium">Give your friends an instant ₹100 welcome gift card. You get 500 Mitra Coins when they verify their first gourmet meal order!</p>
            
            <div className="mt-4 flex flex-col sm:flex-row gap-2.5 items-center bg-white/10 p-2.5 rounded-2xl border border-white/10">
              <span className="font-mono text-xs font-black text-amber-300 uppercase tracking-widest px-2.5">MITRA7276</span>
              <button
                onClick={handleCopyInviteLink}
                className="w-full sm:w-auto px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
          <div className="hidden md:flex justify-end p-4 relative z-0">
            <div className="w-40 h-40 rounded-full bg-indigo-500/20 flex items-center justify-center text-7xl shadow-inner animate-pulse">
              🎁
            </div>
          </div>
        </div>

        {/* Invite form */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
          <h3 className="text-xs font-mono font-black tracking-wider uppercase text-indigo-500">Dispatch Direct Invitation</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Friend's full name"
              className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-white"
            />
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Friend's email address"
              className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-white"
            />
          </div>
          <button
            onClick={handleSendInvite}
            disabled={!inviteEmail || !inviteName}
            className={`w-full py-2.5 text-white text-xs font-bold rounded-xl transition-all cursor-pointer ${
              inviteEmail && inviteName ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            }`}
          >
            Send Email Invitation Link
          </button>
          {inviteStatus && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-xs font-bold">
              {inviteStatus}
            </div>
          )}
        </div>

        {/* Tracking Table */}
        <div className="flex flex-col gap-4">
          <h3 className="text-base font-black tracking-tight">Referral Performance Dashboard</h3>
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 font-mono font-black tracking-wider text-[10px] flex justify-between uppercase text-slate-500">
              <span className="w-1/3">Friend Name</span>
              <span className="w-1/3 text-center">Referral Status</span>
              <span className="w-1/3 text-right">Commission Reward</span>
            </div>
            {invites.map((inv, idx) => (
              <div key={idx} className="p-3.5 flex justify-between items-center bg-white dark:bg-slate-950/20">
                <div className="w-1/3 min-w-0">
                  <p className="font-extrabold truncate">{inv.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono truncate">{inv.email}</p>
                </div>
                <div className="w-1/3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                    inv.status.includes('Pending') 
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' 
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                  }`}>
                    {inv.status}
                  </span>
                </div>
                <span className={`w-1/3 text-right font-mono font-black ${
                  inv.reward.startsWith('+') ? 'text-emerald-500' : 'text-slate-400'
                }`}>{inv.reward}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
}

// 0. AI Mood Recommendation Page
function MoodRecommendationView({
  theme,
  containerClass,
  renderHeader,
  feelingInput,
  setFeelingInput,
  dietPreference,
  setDietPreference,
  maxCalories,
  setMaxCalories,
  onGenerateMoodPlate,
  isGeneratingMoodPlate,
  moodResult,
  onAddRecommendedToCart,
  onSelectRestaurant
}: any) {
  return (
    <div className={containerClass}>
      {renderHeader("AI Mood Recommendation", "Discover personalized Nagpur dishes matching your emotional state", <Sparkles className="w-6 h-6" />)}
      
      <div className="mt-2">
        <MoodAgent
          feelingInput={feelingInput}
          onFeelingInputChange={setFeelingInput}
          dietPreference={dietPreference}
          onDietPreferenceChange={setDietPreference}
          maxCalories={maxCalories}
          onMaxCaloriesChange={setMaxCalories}
          onGenerate={onGenerateMoodPlate}
          isGenerating={isGeneratingMoodPlate}
          moodResult={moodResult}
          onAddRecommendedToCart={onAddRecommendedToCart}
          onSelectRestaurant={onSelectRestaurant}
        />
      </div>
    </div>
  );
}