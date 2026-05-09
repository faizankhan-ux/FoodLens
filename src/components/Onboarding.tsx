import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Soup, 
  Truck, 
  MapPin, 
  Search, 
  Navigation, 
  Check, 
  ArrowRight, 
  ChevronLeft,
  Map as MapIcon,
  Sparkles,
  Locate,
  Building2,
  Users
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Leaflet Icon Fix
const defaultIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #10b981; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.2); position: relative;">
            <div style="background-color: #10b981; width: 100%; height: 100%; border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; position: absolute; opacity: 0.75; top: 0; left: 0;"></div>
          </div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7]
});

function RecenterMap({ coords }: { coords: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, 14);
  }, [coords, map]);
  return null;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  // ✅ CANONICAL ROLES: only 'donor' | 'acceptor' — no restaurant/ngo
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'donor' | 'acceptor' | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mapCoords, setMapCoords] = useState<[number, number]>([12.9716, 77.5946]); // Bangalore Default

  const handleRoleSelect = (selectedRole: 'donor' | 'acceptor') => {
    setRole(selectedRole);
    setStep(2);
  };

  const handleUseGPS = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        await handleLocationUpdate(latitude, longitude);
        setIsLocating(false);
      }, (error) => {
        console.error("GPS Error:", error);
        setIsLocating(false);
      });
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsLocating(false);
    }
  };

  const handleLocationUpdate = async (lat: number, lng: number) => {
    setMapCoords([lat, lng]);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      const address = data.display_name || `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      setLocation({ lat, lng, address });
      setSearchQuery(address);
    } catch (error) {
      console.error("Geocoding Error:", error);
      setLocation({ lat, lng, address: `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}` });
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
      const data = await response.json();
      if (data && data[0]) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setMapCoords([lat, lng]);
        setLocation({ lat, lng, address: data[0].display_name });
      }
    } catch (error) {
      console.error("Search Error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleComplete = async () => {
    if (!role || !location) return;
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      // ✅ Saves 'donor' or 'acceptor' — canonical roles only
      const { error } = await supabase
        .from('profiles')
        .update({
          role: role,
          latitude: location.lat,
          longitude: location.lng,
          address: location.address,
          onboarding_completed: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;
      onComplete();
    } catch (error) {
      console.error("Submission Error:", error);
      alert("Failed to save profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-2xl border-none shadow-2xl shadow-black/5 bg-white/80 backdrop-blur-xl rounded-[3rem] overflow-hidden relative z-10">
        <div className="p-8 md:p-12">
          {/* Progress Indicator */}
          <div className="flex justify-center gap-2 mb-10">
            {[1, 2].map((s) => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'w-8 bg-emerald-600' : 'w-4 bg-gray-100'}`} 
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <LocalBadge className="mb-4 bg-emerald-50 text-emerald-600 border-emerald-100">Step 1: Your Role</LocalBadge>
                  <h2 className="text-4xl font-black tracking-tighter mb-4 text-black">What brings you to FoodLens?</h2>
                  <p className="text-gray-400 font-medium max-w-md mx-auto">Select your primary activity on the platform to personalize your experience.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* DONOR card */}
                  <button 
                    onClick={() => handleRoleSelect('donor')}
                    className={`p-8 rounded-[2rem] border-2 transition-all group relative overflow-hidden ${role === 'donor' ? 'border-emerald-500 bg-emerald-50/50' : 'border-gray-100 hover:border-gray-200 bg-white'}`}
                  >
                    <div className="relative z-10 text-left">
                      <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-200">
                        <Soup size={24} />
                      </div>
                      <h3 className="text-xl font-black mb-2 tracking-tight">Restaurant / Donor</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest leading-relaxed">I have surplus food and want to redistribute it to those in need.</p>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight size={20} className="text-emerald-500" />
                    </div>
                  </button>

                  {/* ACCEPTOR card */}
                  <button 
                    onClick={() => handleRoleSelect('acceptor')}
                    className={`p-8 rounded-[2rem] border-2 transition-all group relative overflow-hidden ${role === 'acceptor' ? 'border-blue-500 bg-blue-50/50' : 'border-gray-100 hover:border-gray-200 bg-white'}`}
                  >
                    <div className="relative z-10 text-left">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-200">
                        <Building2 size={24} />
                      </div>
                      <h3 className="text-xl font-black mb-2 tracking-tight">NGO / Acceptor</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest leading-relaxed">I coordinate food relief and want to accept surplus donations.</p>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight size={20} className="text-blue-500" />
                    </div>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-8"
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setStep(1)}
                    className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="text-left">
                    <LocalBadge className="bg-blue-50 text-blue-600 border-blue-100 uppercase tracking-widest text-[9px]">Step 2: Location</LocalBadge>
                    <h2 className="text-2xl font-black tracking-tighter text-black">Set Operational Area</h2>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Search Bar */}
                  <div className="relative group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors">
                      <Search size={20} />
                    </div>
                    <Input 
                      placeholder="Search for your street or area..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="h-16 pl-14 pr-32 bg-gray-50/50 border-gray-100 rounded-[1.5rem] font-bold focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
                       <Button 
                         variant="ghost" 
                         size="sm" 
                         onClick={handleUseGPS}
                         disabled={isLocating}
                         className="h-10 rounded-xl px-3 hover:bg-emerald-50 hover:text-emerald-600 transition-all flex items-center gap-2"
                       >
                         {isLocating ? <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent animate-spin rounded-full" /> : <Locate size={16} />}
                         <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">GPS</span>
                       </Button>
                       <Button 
                         variant="primary" 
                         size="sm" 
                         onClick={handleSearch}
                         disabled={isSearching}
                         className="h-10 rounded-xl px-4 bg-black hover:bg-gray-800 text-[10px] font-black uppercase tracking-widest"
                       >
                         {isSearching ? '...' : 'Search'}
                       </Button>
                    </div>
                  </div>

                  {/* Map Preview */}
                  <div className="h-64 rounded-[2.5rem] overflow-hidden border border-gray-100 relative shadow-inner">
                    <MapContainer 
                      center={mapCoords} 
                      zoom={14} 
                      style={{ height: '100%', width: '100%' }}
                      zoomControl={false}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={mapCoords} icon={defaultIcon} />
                      <RecenterMap coords={mapCoords} />
                      <MapClickHandler onLocationSelect={handleLocationUpdate} />
                    </MapContainer>
                    <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-white/20 shadow-lg flex items-center gap-3">
                       <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 shrink-0">
                         <MapPin size={16} />
                       </div>
                       <p className="text-[10px] font-bold text-gray-600 line-clamp-1">{location?.address || 'Click map to set location'}</p>
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm shrink-0">
                      <Sparkles size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-emerald-900 mb-1">Operational Radius Active</h4>
                      <p className="text-[10px] font-medium text-emerald-700 leading-relaxed uppercase tracking-widest">We'll notify you of nearby activities within 10km of this area.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button 
                    disabled={!location || isSubmitting}
                    onClick={handleComplete}
                    className="flex-1 h-16 rounded-[1.5rem] bg-black hover:bg-gray-900 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-black/10 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Finalizing Setup...' : 'Confirm & Enter Portal'}
                    {!isSubmitting && <ArrowRight size={16} className="ml-2" />}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Card>

      {/* Decorative Text */}
      <div className="absolute top-[15%] right-[5%] text-[120px] font-black text-black/[0.02] uppercase leading-none tracking-tighter select-none pointer-events-none">
        Location<br/>Context
      </div>
    </div>
  );
};

const LocalBadge = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <span className={`inline-flex items-center px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${className}`}>
    {children}
  </span>
);
