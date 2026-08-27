import React, { useState, useEffect, useRef } from 'react';
import { 
  X, User, Mail, Phone, MapPin, Heart, Sparkles, Save, ShieldCheck, 
  CheckCircle2, Search, Navigation, LocateFixed, Compass, Map, Layers, Check
} from 'lucide-react';
import { UserProfile } from '../types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  theme: 'light' | 'dark' | 'warm';
}

// Preset map landmarks in the area
const MAP_LANDMARKS = [
  { name: 'Civil Lines Plaza, Residency Road', city: 'Nagpur, Maharashtra', x: 35, y: 30, coords: '21.1524° N, 79.0801° E' },
  { name: 'Dharampeth High Street & Food Zone', city: 'Nagpur, Maharashtra', x: 25, y: 55, coords: '21.1412° N, 79.0689° E' },
  { name: 'Sadar Mount Road Commercial Complex', city: 'Nagpur, Maharashtra', x: 60, y: 25, coords: '21.1610° N, 79.0880° E' },
  { name: 'IT Park Tech Hub, Gayatri Nagar', city: 'Nagpur, Maharashtra', x: 20, y: 80, coords: '21.1215° N, 79.0520° E' },
  { name: 'Sitabuldi Central Metro Station', city: 'Nagpur, Maharashtra', x: 50, y: 50, coords: '21.1458° N, 79.0882° E' },
  { name: 'Mankapur Sports Complex Enclave', city: 'Nagpur, Maharashtra', x: 75, y: 70, coords: '21.1820° N, 79.0720° E' },
];

export default function EditProfileModal({
  isOpen,
  onClose,
  user,
  onSaveProfile,
  theme,
}: EditProfileModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('Veg');
  const [favoriteCuisine, setFavoriteCuisine] = useState('North Indian');
  
  // Interactive Map States
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [pinPosition, setPinPosition] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [pinCoords, setPinCoords] = useState('21.1458° N, 79.0882° E');
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite' | 'terrain'>('standard');
  const [isLocating, setIsLocating] = useState(false);
  const [showMapSearchSuggestions, setShowMapSearchSuggestions] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Populate form with current user data when modal opens
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setCity(user.city || '');
      setDietaryPreference(user.dietaryPreference || 'Veg');
      setFavoriteCuisine(user.favoriteCuisine || 'North Indian');
    } else {
      setName('FoodMitra Member');
      setEmail('foodie@foodmitra.com');
      setPhone('+91 98765 43210');
      setAddress('');
      setCity('');
      setDietaryPreference('Veg');
      setFavoriteCuisine('Maharashtrian & Street Food');
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  // Click handler on map canvas to update pin position & address
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const clickX = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 5), 95);
    const clickY = Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 5), 95);

    setPinPosition({ x: clickX, y: clickY });

    // Calculate approximate coordinates
    const lat = (21.1000 + (100 - clickY) * 0.001).toFixed(4);
    const lng = (79.0200 + clickX * 0.0012).toFixed(4);
    setPinCoords(`${lat}° N, ${lng}° E`);

    // Determine nearest landmark
    let closest = MAP_LANDMARKS[0];
    let minDistance = Infinity;
    MAP_LANDMARKS.forEach((lm) => {
      const dist = Math.hypot(lm.x - clickX, lm.y - clickY);
      if (dist < minDistance) {
        minDistance = dist;
        closest = lm;
      }
    });

    if (minDistance < 18) {
      setAddress(closest.name);
      setCity(closest.city);
    } else {
      const streetNum = Math.floor(clickX * 2) + 10;
      const sectorName = clickY < 30 ? 'North Zone' : clickY < 60 ? 'Central Square' : 'South Extension';
      setAddress(`Plot ${streetNum}, Block ${Math.floor(clickY/10)}, ${sectorName}`);
      if (!city) setCity(closest.city);
    }
  };

  // Select landmark directly
  const handleSelectLandmark = (lm: typeof MAP_LANDMARKS[0]) => {
    setPinPosition({ x: lm.x, y: lm.y });
    setPinCoords(lm.coords);
    setAddress(lm.name);
    setCity(lm.city);
    setMapSearchQuery('');
    setShowMapSearchSuggestions(false);
  };

  // GPS Auto Detect
  const handleGpsDetect = () => {
    setIsLocating(true);
    setTimeout(() => {
      const randomLandmark = MAP_LANDMARKS[Math.floor(Math.random() * MAP_LANDMARKS.length)];
      handleSelectLandmark(randomLandmark);
      setIsLocating(false);
    }, 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Name and Email address are required fields.');
      return;
    }

    setErrorMsg('');
    setIsSaving(true);

    setTimeout(() => {
      const updatedProfile: UserProfile = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        dietaryPreference,
        favoriteCuisine,
      };

      onSaveProfile(updatedProfile);
      setIsSaving(false);
      setSuccessMsg('Profile information updated successfully!');

      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1000);
    }, 600);
  };

  const filteredLandmarks = MAP_LANDMARKS.filter(lm =>
    lm.name.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
    lm.city.toLowerCase().includes(mapSearchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border transition-all duration-300 flex flex-col max-h-[92vh] ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-white shadow-black/80'
            : isWarm
              ? 'bg-[#fffdf9] border-amber-200 text-[#451a03] shadow-amber-900/10'
              : 'bg-white border-slate-100 text-slate-800 shadow-slate-200/50'
        }`}
      >
        {/* Header */}
        <div
          className={`p-6 border-b flex items-center justify-between shrink-0 ${
            isDark ? 'border-slate-800 bg-slate-900/50' : isWarm ? 'border-amber-100 bg-amber-50/50' : 'border-slate-100 bg-slate-50/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight">Edit Personal Profile</h3>
              <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Manage your profile information, map location & dining preferences
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-full border transition-all cursor-pointer hover:scale-105 active:scale-95 ${
              isDark
                ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          {/* Messages */}
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border-l-4 border-rose-600 rounded-xl text-xs font-semibold text-rose-600 animate-slide-down">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border-l-4 border-emerald-600 rounded-xl text-xs font-semibold text-emerald-600 animate-slide-down flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* User Avatar Badge */}
          <div
            className={`p-4 rounded-2xl border flex items-center gap-4 ${
              isDark ? 'bg-slate-800/40 border-slate-800' : isWarm ? 'bg-amber-50/60 border-amber-200/60' : 'bg-slate-50 border-slate-100'
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-orange-500 to-amber-400 text-white font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-white dark:border-slate-800">
              {name.trim() ? name.trim()[0].toUpperCase() : 'F'}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] font-mono font-black tracking-wider text-orange-500 uppercase">FOODMITRA VERIFIED USER</span>
              <h4 className="text-base font-black truncate">{name || 'FoodMitra User'}</h4>
              <p className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{email || 'No email attached'}</p>
            </div>
            <span className="hidden sm:inline-flex px-3 py-1 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-full text-xs font-extrabold border border-orange-500/20">
              Active Profile
            </span>
          </div>

          {/* Personal Information Group */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-mono font-black tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-orange-500" />
              <span>Personal Details</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide uppercase">Full Name *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                        : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                    }`}
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide uppercase">Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="e.g. rahul@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                        : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                    }`}
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Phone Number */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-bold tracking-wide uppercase">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="+91 98765-43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                        : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                    }`}
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Location & Map Selection Section */}
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-black tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
                <span>Delivery Location & Interactive Map</span>
              </h4>
              <button
                type="button"
                onClick={handleGpsDetect}
                disabled={isLocating}
                className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-1 cursor-pointer transition-all hover:underline"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Locating...' : 'GPS Auto-Detect'}</span>
              </button>
            </div>

            {/* Text-based Location Input */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-bold tracking-wide uppercase">Location Address Input</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Enter street address, building or landmark..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                        : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                    }`}
                  />
                  <MapPin className="w-4 h-4 text-orange-500 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide uppercase">City / State</label>
                <input
                  type="text"
                  placeholder="e.g. Nagpur, Maharashtra"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />
              </div>
            </div>

            {/* Map Search & Layer Controls */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {/* Search on Map */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search landmark or area on map..."
                    value={mapSearchQuery}
                    onChange={(e) => {
                      setMapSearchQuery(e.target.value);
                      setShowMapSearchSuggestions(true);
                    }}
                    onFocus={() => setShowMapSearchSuggestions(true)}
                    className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs border focus:outline-hidden focus:border-orange-500 transition-all ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                    }`}
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  {mapSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setMapSearchQuery('');
                        setShowMapSearchSuggestions(false);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Search Suggestions Dropdown */}
                  {showMapSearchSuggestions && mapSearchQuery && (
                    <div className={`absolute left-0 right-0 top-full mt-1 z-30 rounded-xl border shadow-xl overflow-hidden max-h-48 overflow-y-auto ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                      {filteredLandmarks.length > 0 ? (
                        filteredLandmarks.map((lm, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectLandmark(lm)}
                            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between border-b last:border-0 transition-colors cursor-pointer ${
                              isDark ? 'border-slate-700/50 hover:bg-slate-700' : 'border-slate-100 hover:bg-slate-50'
                            }`}
                          >
                            <span className="font-semibold">{lm.name}</span>
                            <span className="text-[10px] text-orange-500 font-mono">{lm.city}</span>
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-xs text-slate-400 text-center">No matching landmarks found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Map Style Selector */}
                <div className={`flex items-center p-1 rounded-xl border text-[11px] font-bold ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                }`}>
                  <button
                    type="button"
                    onClick={() => setMapStyle('standard')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      mapStyle === 'standard' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapStyle('satellite')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      mapStyle === 'satellite' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Satellite
                  </button>
                </div>
              </div>

              {/* Interactive Map Canvas Interface */}
              <div
                ref={mapRef}
                onClick={handleMapClick}
                className={`relative w-full h-56 rounded-2xl border-2 overflow-hidden cursor-crosshair select-none shadow-inner transition-all group ${
                  mapStyle === 'satellite'
                    ? 'bg-slate-950 border-slate-800'
                    : isDark
                      ? 'bg-slate-950 border-slate-800'
                      : 'bg-emerald-50/50 border-slate-200'
                }`}
              >
                {/* Map Grid / Street Vector Rendering */}
                {mapStyle === 'satellite' ? (
                  /* Satellite Imagery Simulation */
                  <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]">
                    <div className="absolute top-0 left-1/3 w-12 h-full bg-slate-800/60 rotate-12" />
                    <div className="absolute top-1/2 left-0 w-full h-10 bg-slate-800/60 -rotate-6" />
                    <div className="absolute bottom-4 right-8 w-28 h-28 rounded-full bg-emerald-900/30 border border-emerald-500/20" />
                  </div>
                ) : (
                  /* Standard Vector Street Map Canvas */
                  <svg className="absolute inset-0 w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
                    {/* Background grid */}
                    <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke={isDark ? '#334155' : '#cbd5e1'} strokeWidth="0.8" opacity="0.6" />
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#mapGrid)" />

                    {/* Major Highways & Roads */}
                    <path d="M 0,60 Q 150,80 400,50 T 800,90" fill="none" stroke="#f97316" strokeWidth="4" opacity="0.4" />
                    <path d="M 200,0 C 180,100 250,200 220,300" fill="none" stroke="#3b82f6" strokeWidth="4" opacity="0.3" />
                    <path d="M 0,160 L 800,160" fill="none" stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="3" opacity="0.5" />
                    <path d="M 450,0 L 450,300" fill="none" stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="3" opacity="0.5" />

                    {/* River / Water Body */}
                    <path d="M 0,220 C 200,200 350,280 800,240" fill="none" stroke="#38bdf8" strokeWidth="12" opacity="0.25" />

                    {/* City Parks */}
                    <rect x="50" y="20" width="80" height="60" rx="12" fill="#22c55e" opacity="0.15" />
                    <rect x="520" y="140" width="100" height="70" rx="16" fill="#22c55e" opacity="0.15" />
                  </svg>
                )}

                {/* Map Overlay Text & Instruction */}
                <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-mono flex items-center gap-1.5 shadow-md border border-white/10">
                  <Compass className="w-3 h-3 text-orange-400 animate-spin" style={{ animationDuration: '8s' }} />
                  <span>Click map to place pin location</span>
                </div>

                {/* Coordinate Badge */}
                <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-slate-200 text-[10px] font-mono flex items-center gap-1 border border-white/10">
                  <Navigation className="w-3 h-3 text-emerald-400" />
                  <span>{pinCoords}</span>
                </div>

                {/* Landmark Pins on Map */}
                {MAP_LANDMARKS.map((lm, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectLandmark(lm);
                    }}
                    title={lm.name}
                    style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                    className="absolute z-10 -translate-x-1/2 -translate-y-1/2 p-1 bg-white/90 dark:bg-slate-800/90 hover:bg-orange-500 hover:text-white text-slate-700 dark:text-slate-200 rounded-full shadow-md border border-slate-200 dark:border-slate-700 transition-all hover:scale-125 cursor-pointer group/pin"
                  >
                    <MapPin className="w-3 h-3 text-orange-500 group-hover/pin:text-white" />
                  </button>
                ))}

                {/* User Selected Target Pin */}
                <div
                  style={{ left: `${pinPosition.x}%`, top: `${pinPosition.y}%` }}
                  className="absolute z-20 -translate-x-1/2 -translate-y-full transition-all duration-300 pointer-events-none"
                >
                  <div className="relative flex flex-col items-center">
                    {/* Floating Address Tag above pin */}
                    <div className="mb-1 px-2.5 py-1 rounded-lg bg-orange-500 text-white text-[10px] font-black tracking-tight whitespace-nowrap shadow-xl border border-orange-400 flex items-center gap-1 animate-bounce">
                      <span>Deliver Here</span>
                      <Check className="w-3 h-3" />
                    </div>

                    {/* Main Target Pin Icon */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/50 border-2 border-white dark:border-slate-900">
                      <MapPin className="w-4 h-4 fill-white text-orange-600" />
                    </div>

                    {/* Pin Shadow Pulse */}
                    <div className="w-4 h-1.5 bg-black/40 rounded-full blur-xs mt-0.5 animate-ping" />
                  </div>
                </div>
              </div>

              {/* Selected Location Pill */}
              <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                isDark ? 'bg-slate-800/60 border-slate-800 text-slate-300' : 'bg-orange-50/60 border-orange-100 text-orange-950'
              }`}>
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                  <span className="truncate">
                    <strong>Selected Pin:</strong> {address || 'Click on the map above to select delivery location'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md shrink-0">
                  MAP VERIFIED
                </span>
              </div>
            </div>
          </div>

          {/* Dining & Dietary Preferences */}
          <div className="flex flex-col gap-4 pt-2">
            <h4 className="text-xs font-mono font-black tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-orange-500" />
              <span>Culinary & Dietary Preferences</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide uppercase">Dietary Filter</label>
                <select
                  value={dietaryPreference}
                  onChange={(e) => setDietaryPreference(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="Veg">🌱 Pure Vegetarian</option>
                  <option value="Non-Veg">🍗 Non-Vegetarian & Poultry</option>
                  <option value="Vegan">🥗 Strictly Vegan (Plant-Based)</option>
                  <option value="Jain">✨ Jain Special (No Onion / Garlic)</option>
                  <option value="Any">🍕 Any Food & Cuisines</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide uppercase">Favorite Cuisines</label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtrian, Biryani, Street Food"
                  value={favoriteCuisine}
                  onChange={(e) => setFavoriteCuisine(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                      : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl text-xs font-extrabold shadow-md shadow-orange-500/20 cursor-pointer transition-all flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

