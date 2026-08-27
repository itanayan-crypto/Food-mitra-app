import React, { useState, useEffect, useRef } from 'react';
import { 
  X, MapPin, Search, LocateFixed, Compass, Navigation, Check, Layers
} from 'lucide-react';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: string;
  onSelectLocation: (location: string) => void;
  theme: 'light' | 'dark' | 'warm';
}

const MAP_LANDMARKS = [
  { name: 'Civil Lines Plaza, Residency Road', city: 'Nagpur, Maharashtra', x: 35, y: 30, coords: '21.1524° N, 79.0801° E' },
  { name: 'Dharampeth High Street & Food Zone', city: 'Nagpur, Maharashtra', x: 25, y: 55, coords: '21.1412° N, 79.0689° E' },
  { name: 'Sadar Mount Road Commercial Complex', city: 'Nagpur, Maharashtra', x: 60, y: 25, coords: '21.1610° N, 79.0880° E' },
  { name: 'IT Park Tech Hub, Gayatri Nagar', city: 'Nagpur, Maharashtra', x: 20, y: 80, coords: '21.1215° N, 79.0520° E' },
  { name: 'Sitabuldi Central Metro Station', city: 'Nagpur, Maharashtra', x: 50, y: 50, coords: '21.1458° N, 79.0882° E' },
  { name: 'Mankapur Sports Complex Enclave', city: 'Nagpur, Maharashtra', x: 75, y: 70, coords: '21.1820° N, 79.0720° E' },
  { name: 'Bandra Kurla Complex (BKC)', city: 'Mumbai, Maharashtra', x: 40, y: 45, coords: '19.0657° N, 72.8687° E' },
  { name: 'Koregaon Park Food Hub', city: 'Pune, Maharashtra', x: 55, y: 60, coords: '18.5362° N, 73.8940° E' },
  { name: 'Connaught Place Circle', city: 'Delhi, NCR', x: 45, y: 35, coords: '28.6315° N, 77.2167° E' },
  { name: 'Indiranagar 100ft Road', city: 'Bengaluru, Karnataka', x: 65, y: 75, coords: '12.9784° N, 77.6408° E' },
];

export default function LocationPickerModal({
  isOpen,
  onClose,
  currentLocation,
  onSelectLocation,
  theme,
}: LocationPickerModalProps) {
  const [addressInput, setAddressInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [pinPosition, setPinPosition] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [pinCoords, setPinCoords] = useState('21.1458° N, 79.0882° E');
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite'>('standard');
  const [isLocating, setIsLocating] = useState(false);
  const [showMapSearchSuggestions, setShowMapSearchSuggestions] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (currentLocation) {
        setAddressInput(currentLocation);
        setCityInput('');
      } else {
        setAddressInput('');
        setCityInput('');
      }
    }
  }, [isOpen, currentLocation]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const clickX = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 5), 95);
    const clickY = Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 5), 95);

    setPinPosition({ x: clickX, y: clickY });

    const lat = (21.1000 + (100 - clickY) * 0.001).toFixed(4);
    const lng = (79.0200 + clickX * 0.0012).toFixed(4);
    setPinCoords(`${lat}° N, ${lng}° E`);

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
      setAddressInput(closest.name);
      setCityInput(closest.city);
    } else {
      const streetNum = Math.floor(clickX * 2) + 10;
      const sectorName = clickY < 30 ? 'North Zone' : clickY < 60 ? 'Central Square' : 'South Sector';
      setAddressInput(`Plot ${streetNum}, Block ${Math.floor(clickY / 10)}, ${sectorName}`);
      if (!cityInput) setCityInput('Nagpur, Maharashtra');
    }
  };

  const handleSelectLandmark = (lm: typeof MAP_LANDMARKS[0]) => {
    setPinPosition({ x: lm.x, y: lm.y });
    setPinCoords(lm.coords);
    setAddressInput(lm.name);
    setCityInput(lm.city);
    setMapSearchQuery('');
    setShowMapSearchSuggestions(false);
  };

  const handleGpsDetect = () => {
    setIsLocating(true);
    setTimeout(() => {
      const randomLandmark = MAP_LANDMARKS[Math.floor(Math.random() * 6)];
      handleSelectLandmark(randomLandmark);
      setIsLocating(false);
    }, 600);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const fullLoc = addressInput.trim() 
      ? (cityInput.trim() ? `${addressInput.trim()}, ${cityInput.trim()}` : addressInput.trim())
      : '';
    
    onSelectLocation(fullLoc);
    onClose();
  };

  const filteredLandmarks = MAP_LANDMARKS.filter(lm =>
    lm.name.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
    lm.city.toLowerCase().includes(mapSearchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border transition-all duration-300 flex flex-col max-h-[90vh] ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-white shadow-black/80'
            : isWarm
              ? 'bg-[#fffdf9] border-amber-200 text-[#451a03] shadow-amber-900/10'
              : 'bg-white border-slate-100 text-slate-800 shadow-slate-200/50'
        }`}
      >
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between shrink-0 ${
            isDark ? 'border-slate-800 bg-slate-900/50' : isWarm ? 'border-amber-100 bg-amber-50/50' : 'border-slate-100 bg-slate-50/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">Select Delivery Location</h3>
              <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Pin address on map, search landmarks, or use GPS
              </p>
            </div>
          </div>

          <button
            type="button"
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

        {/* Content Body */}
        <form onSubmit={handleConfirm} className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          
          {/* Free-form Location Text Input Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[11px] font-bold tracking-wide uppercase text-slate-400">Street Address / Landmark</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Civil Lines, Residency Road"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white'
                      : 'bg-slate-50 border-slate-200 placeholder-slate-400 text-slate-800'
                  }`}
                />
                <MapPin className="w-4 h-4 text-orange-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold tracking-wide uppercase text-slate-400">City / Region</label>
              <input
                type="text"
                placeholder="e.g. Nagpur"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs border font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Map Controls: Landmark Search Bar & GPS Auto Detect */}
          <div className="flex items-center gap-2">
            {/* Search Input */}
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
                className={`w-full pl-8 pr-7 py-2 rounded-xl text-xs border focus:outline-hidden focus:border-orange-500 transition-all ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500'
                    : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                }`}
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              {mapSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setMapSearchQuery('');
                    setShowMapSearchSuggestions(false);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Suggestions Dropdown */}
              {showMapSearchSuggestions && mapSearchQuery && (
                <div className={`absolute left-0 right-0 top-full mt-1 z-30 rounded-xl border shadow-xl overflow-hidden max-h-44 overflow-y-auto ${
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
                    <div className="p-2.5 text-xs text-slate-400 text-center">No matching landmarks found</div>
                  )}
                </div>
              )}
            </div>

            {/* GPS Auto-Detect Button */}
            <button
              type="button"
              onClick={handleGpsDetect}
              disabled={isLocating}
              className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isDark
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-orange-400'
                  : 'bg-orange-50 border-orange-200 hover:bg-orange-100 text-orange-600'
              }`}
            >
              <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-orange-500' : ''}`} />
              <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'GPS Detect'}</span>
            </button>

            {/* Map Style Selector */}
            <div className={`flex items-center p-1 rounded-xl border text-[10px] font-bold ${
              isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => setMapStyle('standard')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  mapStyle === 'standard' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setMapStyle('satellite')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  mapStyle === 'satellite' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Satellite
              </button>
            </div>
          </div>

          {/* Interactive Map Canvas Container */}
          <div
            ref={mapRef}
            onClick={handleMapClick}
            className={`relative w-full h-52 rounded-2xl border-2 overflow-hidden cursor-crosshair select-none shadow-inner transition-all group ${
              mapStyle === 'satellite'
                ? 'bg-slate-950 border-slate-800'
                : isDark
                  ? 'bg-slate-950 border-slate-800'
                  : 'bg-emerald-50/50 border-slate-200'
            }`}
          >
            {/* Map Grid / Street Rendering */}
            {mapStyle === 'satellite' ? (
              <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]">
                <div className="absolute top-0 left-1/3 w-12 h-full bg-slate-800/60 rotate-12" />
                <div className="absolute top-1/2 left-0 w-full h-10 bg-slate-800/60 -rotate-6" />
                <div className="absolute bottom-4 right-8 w-28 h-28 rounded-full bg-emerald-900/30 border border-emerald-500/20" />
              </div>
            ) : (
              <svg className="absolute inset-0 w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
                <pattern id="mapGridModal" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M 28 0 L 0 0 0 28" fill="none" stroke={isDark ? '#334155' : '#cbd5e1'} strokeWidth="0.8" opacity="0.6" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#mapGridModal)" />

                <path d="M 0,50 Q 150,70 400,40 T 800,80" fill="none" stroke="#f97316" strokeWidth="4" opacity="0.4" />
                <path d="M 180,0 C 160,90 230,180 200,280" fill="none" stroke="#3b82f6" strokeWidth="4" opacity="0.3" />
                <path d="M 0,140 L 800,140" fill="none" stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="3" opacity="0.5" />
                <path d="M 400,0 L 400,280" fill="none" stroke={isDark ? '#475569' : '#94a3b8'} strokeWidth="3" opacity="0.5" />

                <path d="M 0,200 C 180,180 320,260 800,220" fill="none" stroke="#38bdf8" strokeWidth="10" opacity="0.25" />
                <rect x="40" y="15" width="70" height="50" rx="10" fill="#22c55e" opacity="0.15" />
                <rect x="480" y="120" width="90" height="60" rx="14" fill="#22c55e" opacity="0.15" />
              </svg>
            )}

            {/* Map Instructions Badge */}
            <div className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-mono flex items-center gap-1 shadow-md border border-white/10">
              <Compass className="w-3 h-3 text-orange-400 animate-spin" style={{ animationDuration: '8s' }} />
              <span>Click map to relocate delivery pin</span>
            </div>

            {/* Coordinates Badge */}
            <div className="absolute bottom-2.5 right-2.5 z-10 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-slate-200 text-[10px] font-mono flex items-center gap-1 border border-white/10">
              <Navigation className="w-3 h-3 text-emerald-400" />
              <span>{pinCoords}</span>
            </div>

            {/* Landmark Pins */}
            {MAP_LANDMARKS.slice(0, 6).map((lm, idx) => (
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

            {/* User Selected Pin */}
            <div
              style={{ left: `${pinPosition.x}%`, top: `${pinPosition.y}%` }}
              className="absolute z-20 -translate-x-1/2 -translate-y-full transition-all duration-300 pointer-events-none"
            >
              <div className="relative flex flex-col items-center">
                <div className="mb-0.5 px-2 py-0.5 rounded-md bg-orange-500 text-white text-[9px] font-black tracking-tight whitespace-nowrap shadow-lg border border-orange-400 flex items-center gap-0.5 animate-bounce">
                  <span>Deliver Point</span>
                  <Check className="w-2.5 h-2.5" />
                </div>

                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/50 border-2 border-white dark:border-slate-900">
                  <MapPin className="w-3.5 h-3.5 fill-white text-orange-600" />
                </div>

                <div className="w-3 h-1 bg-black/40 rounded-full blur-xs mt-0.5 animate-ping" />
              </div>
            </div>
          </div>

          {/* Location Summary Bar */}
          <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
            isDark ? 'bg-slate-800/60 border-slate-800 text-slate-300' : 'bg-orange-50/60 border-orange-100 text-orange-950'
          }`}>
            <div className="flex items-center gap-2 truncate">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="truncate">
                <strong>Point:</strong> {addressInput ? `${addressInput}${cityInput ? `, ${cityInput}` : ''}` : 'Click map to choose location'}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md shrink-0">
              GPS PINNED
            </span>
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl text-xs font-extrabold shadow-md shadow-orange-500/20 cursor-pointer transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Set Location</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
