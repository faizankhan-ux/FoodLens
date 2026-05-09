
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Recycle, 
  Trash2, 
  Leaf, 
  Sprout, 
  MessageSquare, 
  Clock, 
  Plus, 
  Activity,
  FileText,
  Truck,
  Star,
  CheckCircle,
  MapPin,
  ChevronRight,
  Video,
  X,
  Shield,
  Send,
  Zap,
  Check,
  AlertCircle,
  QrCode,
  LayoutDashboard,
  ScanSearch,
  Soup,
  MapPinned,
  BrainCircuit,
  Smartphone,
  Layout,
  Settings,
  HelpCircle,
  ShieldCheck,
  Construction,
  LogOut,
  List,
  Box,
  TrendingDown,
  BarChart3,
  Scale,
  ArrowRight,
  Menu,
  User,
  Users,
  Search,
  Flag,
  Home,
  Heart,
  PhoneCall,
  ExternalLink,
  Calendar,
  Tag
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Timeline } from './ui/modern-timeline';

import { Alert, AlertIcon, AlertTitle } from './ui/alert-1';
import { RiNotificationFill } from '@remixicon/react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

// --- Types ---
interface FoodBatch {
  id: string;
  food_item: string;
  weight: string;
  pickupTime: string;
  status: 'pending' | 'collected' | 'missed';
}

interface RedistributionRecord {
  id: string;
  date: string;
  partner: string;
  items: string;
  impactScore: string;
  documentation: string;
}

interface UserProfile {
  id: string;
  name: string;
  category: string;
  organization: string;
  phone: string;
  latitude?: number;
  longitude?: number;
  address?: string;
}

// --- Components ---
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div className={`bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, className = '', variant = 'neutral' }: { children: React.ReactNode; className?: string; variant?: 'neutral' | 'success' | 'danger' | 'warning' | 'primary'; [key: string]: any }) => {
  const variants = {
    neutral: 'bg-gray-100 text-gray-800 border-gray-200',
    success: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    danger: 'bg-rose-50 text-rose-600 border-rose-100',
    warning: 'bg-amber-50 text-amber-600 border-amber-100',
    primary: 'bg-blue-50 text-blue-600 border-blue-100',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }: { children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'; className?: string; disabled?: boolean }) => {
  const variants = {
    primary: 'bg-black text-white hover:bg-gray-800 shadow-lg shadow-black/10',
    secondary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200',
    outline: 'bg-white text-black border border-gray-200 hover:border-black',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-lg shadow-rose-200',
    ghost: 'hover:bg-gray-100 text-gray-500 hover:text-black',
  };
  
  return (
    <button 
      disabled={disabled}
      onClick={onClick}
      className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Leaflet Icon Helper
const getMarkerIcon = (severity: string) => {
  const color = severity === 'Critical' ? '#f43f5e' : 
                severity === 'High' ? '#f97316' :
                severity === 'Medium' ? '#f59e0b' : '#10b981';
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.2); position: relative;">
            <div style="background-color: ${color}; width: 100%; height: 100%; border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; position: absolute; opacity: 0.75; top: 0; left: 0;"></div>
          </div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-location-icon',
  html: `<div style="background-color: #3b82f6; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(59,130,246,0.5); position: relative;">
          <div style="background-color: #3b82f6; width: 100%; height: 100%; border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; position: absolute; opacity: 0.5; top: 0; left: 0;"></div>
        </div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

function RecenterMap({ coords }: { coords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView(coords, map.getZoom());
    }
  }, [coords, map]);
  return null;
}

function MapClickHandler({ onClick }: { onClick: (e: any) => void }) {
  useMapEvents({
    click: onClick,
  });
  return null;
}

const SettingsToggle = ({ enabled, onToggle, label, desc }: { enabled: boolean; onToggle: () => void; label: string; desc: string }) => (
  <div onClick={onToggle} className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl group hover:border-emerald-100 transition-colors cursor-pointer">
    <div className="max-w-[70%]">
      <h5 className="font-bold text-sm text-gray-900 mb-1">{label}</h5>
      <p className="text-xs text-gray-400 font-medium leading-relaxed">{desc}</p>
    </div>
    <div className="flex items-center gap-3">
       <span className={`text-[10px] font-black uppercase tracking-widest ${enabled ? 'text-emerald-600' : 'text-gray-300'}`}>{enabled ? 'Active' : 'Disabled'}</span>
       <div className={`w-12 h-6 ${enabled ? 'bg-emerald-600' : 'bg-gray-200'} rounded-full p-1 flex ${enabled ? 'justify-end' : 'justify-start'} transition-all shadow-inner`}>
          <motion.div layout className="w-4 h-4 bg-white rounded-full shadow-sm" />
       </div>
    </div>
  </div>
);


// --- Main Application ---

export const AcceptorDashboard = (props: any) => {
  const { setActiveTab, isAnyModalOpen, setSearchQuery, setSelectedClassification, setIsClassificationDetailModalOpen, 
    activeTab,
    isSidebarCollapsed,
    userProfile,
    selectedReport,
    isDetailModalOpen,
    selectedListing,
    isListingDetailModalOpen,
    selectedClassification,
    isClassificationDetailModalOpen,
    searchQuery,
    searchResults,
    isSearchLoading,
    searchedCoords,
    clickedCoords,
    redistributionStats,
    logisticsOverview,
    ecoInsights,
    timelineEvents,
    activityFeed,
    analyzedRecords,
    isAnalyzing,
    batches,
    impactRecords,
    notifications,
    aiSummary,
    logisticsStats,
    marketStats,
    trendingFood,
    recentListings,
    nearbyPartners,
    isGeneratingSummary,
    chatInput,
    chatHistory,
    isReportModalOpen,
    reportSuccess,
    isLoading,
    redistributionRequests,
    foodListings,
    isListingModalOpen,
    listingForm,
    isSubmitting,
    listingsTab,
    reportForm,
    isReporting,
    userCoords,
    isLocating,
    userSettings,
    Card,
    Badge,
    Button,
    getDistance,
    getMarkerIcon,
    SettingsToggle,
    initData,
    fetchSettings,
    updateSetting,
    fetchProfile,
    fetchFoodListings,
    fetchRedistributionRequests,
    fetchPartners,
    handleCreateListing,
    handleViewReportDetails,
    handleViewListingDetails,
    handleViewClassificationDetails,
    handleSearchLocation,
    selectSearchLocation,
    refreshDashboardStats,
    handleRequestRedistribution,
    detectUserLocation,
    handleMapClick,
    handleLogout,
    addNotification,
    handleMarkCollected,
    generateAiSummary,
    sendReminder,
    handleChatSend,
    setIsListingModalOpen,
    setIsReportModalOpen,
    setReportSuccess,
    setIsDetailModalOpen,
    setIsListingDetailModalOpen,
    setReportForm
  } = props;

  return (
    <main>
          <AnimatePresence mode="wait">
            
            {/* 1. Switchable Organization Tabs */}
            {userProfile && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-12"
              >
                {/* 1. Dashboard Tab Overview */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-6">
                    {/* Top Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                         { label: 'Meals Redistributed', value: redistributionStats.mealsRedistributed, trend: 'Verified', icon: Soup, color: 'text-emerald-600' },
                         { label: 'Active Requests', value: redistributionStats.activeRequests, trend: 'Live', icon: Truck, color: 'text-blue-600' },
                         { label: 'NGOs Connected', value: redistributionStats.ngosConnected, trend: 'Active', icon: Users, color: 'text-amber-600' },
                         { label: 'Efficiency Score', value: redistributionStats.efficiencyScore, trend: 'AI Optimized', icon: Zap, color: redistributionStats.efficiencyScore === 'A+' ? 'text-emerald-600' : 'text-amber-600' },
                      ].map((stat, i) => (
                        <div key={i}>
                          <Card className="p-6 border-none shadow-sm bg-white">
                            <div className="flex items-center justify-between mb-4">
                              <div className={`p-3 rounded-xl bg-gray-50 ${stat.color}`}>
                                <stat.icon size={20} />
                              </div>
                              <span className="text-[10px] font-black text-gray-400 bg-gray-50 px-2 py-1 rounded-full">{stat.trend}</span>
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                            <h4 className="text-2xl font-black tracking-tight">{stat.value}</h4>
                          </Card>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-8">
                        <Card className="p-8">
                          <div className="flex items-center justify-between mb-8">
                            <div>
                               <h3 className="text-xl font-black tracking-tight">Redistribution Intelligence</h3>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI-Extracted Logistics Trends</p>
                            </div>
                            <Badge variant="primary">Logistics Engine</Badge>
                          </div>
                          
                          <div className="space-y-6">
                             <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100/50">
                                <div className="flex items-center gap-3 mb-4">
                                   <BrainCircuit className="text-emerald-600" size={18} />
                                   <h5 className="text-xs font-black uppercase tracking-widest text-emerald-900">Latest Insights</h5>
                                </div>
                                <p className="text-sm font-medium text-emerald-900/70 leading-relaxed">
                                   {ecoInsights}
                                </p>
                             </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Food Categories</p>
                                   <div className="flex flex-wrap gap-2">
                                      {logisticsOverview.foodCategories.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
                                   </div>
                                </div>
                                <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Verified Partners</p>
                                   <div className="flex flex-wrap gap-2">
                                      {logisticsOverview.activePartners.map(a => <Badge key={a} variant="danger">{a}</Badge>)}
                                   </div>
                                </div>
                             </div>
                          </div>
                        </Card>
                      </div>

                      <div className="lg:col-span-4">
                        <Card className="p-8 h-full flex flex-col">
                          <div className="mb-8">
                            <h3 className="text-xl font-black tracking-tight">Impact Snapshot</h3>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recent Events</p>
                          </div>
                          <div className="space-y-6 flex-1">
                             {timelineEvents.slice(0, 2).map((event, i) => (
                                <div key={i} className="flex gap-4 group">
                                   <div className="flex flex-col items-center">
                                      <div className={`w-3 h-3 rounded-full mt-1 ${event.type === 'Classification' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                                      {i === 0 && <div className="w-0.5 flex-1 bg-gray-100 my-1 group-last:hidden" />}
                                   </div>
                                   <div>
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{event.date}</p>
                                      <h5 className="text-sm font-black tracking-tight">{event.title}</h5>
                                      <p className="text-xs text-gray-400 line-clamp-1">{event.desc}</p>
                                   </div>
                                </div>
                             ))}
                          </div>
                          <Button variant="outline" className="w-full mt-6" onClick={() => setActiveTab('redistribution')}>
                             View Full Impact <ChevronRight size={14} />
                          </Button>
                        </Card>
                      </div>
                    </div>
                  </div>
                )}
                {/* 2. Food Listings Tab */}
                {activeTab === 'listings' && (
                  <div className="max-w-7xl mx-auto space-y-12">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div className="max-w-2xl">
                         <h3 className="text-5xl font-black tracking-tighter mb-4">Food Listings</h3>
                         <p className="text-xl text-gray-400 font-medium tracking-tight">Manage surplus food availability, upload new batches for analysis, and coordinate with nearby NGOs.</p>
                      </div>
                      <div className="flex gap-3">
                         <Button 
                           onClick={() => setIsListingModalOpen(true)}
                           className="rounded-2xl bg-black px-6 py-6 font-black uppercase tracking-widest text-[10px]"
                         >
                           Add Food Batch
                         </Button>
                      </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                       {/* AI Analysis Section */}
                       <div className="lg:col-span-12">
                          <Card className="p-8 border-dashed border-2 border-gray-100 bg-gray-50/30">
                             <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                                   <ScanSearch size={20} />
                                </div>
                                <div>
                                   <h4 className="text-sm font-black uppercase tracking-tight">AI Food Intelligence</h4>
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Upload photo for automated logistics estimation</p>
                                </div>
                             </div>
                             
                          </Card>
                       </div>

                       {/* Active Listings Section */}
                       <div className="lg:col-span-12 space-y-6">
                          <div className="flex items-center justify-between">
                             <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Active Redistribution Inventory</h4>
                             <div className="flex gap-2">
                                {['All', 'Veg', 'Non-Veg', 'Bakery', 'Cooked Meals'].map(cat => (
                                   <button key={cat} className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-gray-100 hover:border-black transition-all">
                                      {cat}
                                   </button>
                                ))}
                             </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {foodListings.map((listing, i) => (
                             <Card key={listing.id || i} className="overflow-hidden group hover:shadow-2xl transition-all duration-500 border-none bg-gray-50/50">
                               <div className="aspect-[16/10] overflow-hidden relative">
                                  {listing.image_url ? (
                                    <img 
                                      src={listing.image_url} 
                                      alt={listing.title} 
                                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300">
                                       <Soup size={48} />
                                    </div>
                                  )}
                                  <div className="absolute top-4 left-4 flex gap-2">
                                     <Badge variant="primary" className="bg-white/90 backdrop-blur-md border-none text-black">{listing.food_type}</Badge>
                                     <Badge variant="success" className="bg-emerald-500 text-white border-none">{listing.status}</Badge>
                                  </div>
                               </div>
                               
                               <div className="p-8">
                                  <div className="flex justify-between items-start mb-4">
                                     <div>
                                        <h5 className="text-xl font-black tracking-tight mb-1">{listing.title}</h5>
                                        <div className="flex items-center gap-2">
                                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Type: {listing.food_type}</p>
                                          {userCoords && listing.latitude && (
                                            <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                              <MapPin size={8} /> {getDistance(userCoords[0], userCoords[1], parseFloat(listing.latitude), parseFloat(listing.longitude)).toFixed(1)}km
                                            </span>
                                          )}
                                        </div>
                                     </div>
                                     <div className="text-right">
                                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Servings</p>
                                        <p className="font-black text-lg">{listing.estimated_servings || 'TBD'}</p>
                                     </div>
                                  </div>
                                  
                                  <p className="text-sm text-gray-500 font-medium line-clamp-2 mb-6 h-10 leading-relaxed">{listing.description || 'No description provided for this food batch.'}</p>
                                  
                                  <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                     <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-black text-[8px]">
                                           {listing.seller_id?.charAt(0) || 'U'}
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Donor ID: {listing.seller_id?.split('-')[0]}</span>
                                     </div>
                                     <Button 
                                       size="sm" 
                                       onClick={() => handleViewListingDetails(listing.id)}
                                       className="rounded-xl bg-black px-4 h-10 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                                     >
                                       View Details
                                     </Button>
                                  </div>
                               </div>
                             </Card>
                            ))}
                          </div>
                       </div>
                    </div>
                  </div>
                )}

                {/* 5. Live Food Map Tab */}
                {activeTab === 'map' && (
                  <div className="max-w-7xl mx-auto space-y-10">
                    <div className="text-center mb-10">
                       <h3 className="text-5xl font-black tracking-tighter mb-4">Live Food Map</h3>
                       <p className="text-xl text-gray-400 font-medium tracking-tight">Coordinate real-time surplus redistribution between donors and NGOs.</p>
                    </div>

                    {/* Top Metrics Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                       {[
                         { label: 'Urgent Redists', value: redistributionRequests?.filter(r => r.severity === 'Critical').length.toString() || '0', icon: AlertCircle, color: 'text-rose-600', trend: 'High Priority' },
                         { label: 'NGO Pickups', value: redistributionRequests?.filter(r => r.status === 'Accepted').length.toString() || '0', icon: Clock, color: 'text-amber-600', trend: 'In Queue' },
                         { label: 'Food Listings Today', value: redistributionRequests?.length.toString() || '0', icon: MessageSquare, color: 'text-blue-600', trend: '+14% vs yesterday' },
                         { label: 'Logistics Score', value: '94%', icon: Truck, color: 'text-emerald-600', trend: 'Optimal' },
                       ].map((metric, i) => (
                         <div key={i}>
                           <Card className="p-6 border-gray-50 flex items-center gap-5">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-50 ${metric.color}`}>
                               <metric.icon size={20} />
                             </div>
                             <div>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{metric.label}</p>
                               <div className="flex items-baseline gap-2">
                                 <span className="text-2xl font-black tracking-tight">{metric.value}</span>
                                 <span className="text-[9px] font-black text-gray-300 uppercase tracking-tighter">{metric.trend}</span>
                               </div>
                             </div>
                           </Card>
                         </div>
                       ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                       {/* Map Monitoring Section */}
                       <Card className="lg:col-span-2 h-[500px] border-gray-100 relative overflow-hidden group p-0">
                           {/* Search Overlay */}
                           <AnimatePresence>
                             {!isAnyModalOpen && (
                               <motion.div 
                                 initial={{ opacity: 0, y: -20 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 exit={{ opacity: 0, y: -20 }}
                                 className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex gap-2 w-full max-w-sm px-4"
                               >
                                 <div className="relative flex-1 group">
                                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={14} />
                                   <Input 
                                     placeholder="Search and navigate map..."
                                     value={searchQuery}
                                     onChange={(e) => {
                                       setSearchQuery(e.target.value);
                                       handleSearchLocation(e.target.value);
                                     }}
                                     className="w-full pl-10 pr-4 h-11 rounded-xl bg-white/95 backdrop-blur-md border-none shadow-xl font-bold text-[11px] focus:ring-black"
                                   />
                                   <AnimatePresence>
                                     {searchResults.length > 0 && (
                                       <motion.div 
                                         initial={{ opacity: 0, y: 10 }}
                                         animate={{ opacity: 1, y: 0 }}
                                         exit={{ opacity: 0, y: 10 }}
                                         className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-100 overflow-hidden max-h-60 overflow-y-auto no-scrollbar"
                                       >
                                         {searchResults.map((result, idx) => (
                                           <button
                                             key={idx}
                                             onClick={() => selectSearchLocation(result)}
                                             className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-none"
                                           >
                                             <MapPin size={12} className="text-emerald-500 shrink-0" />
                                             <div className="overflow-hidden">
                                               <p className="text-[10px] font-black text-gray-800 truncate">{result.display_name.split(',')[0]}</p>
                                               <p className="text-[8px] font-bold text-gray-400 truncate">{result.display_name}</p>
                                             </div>
                                           </button>
                                         ))}
                                       </motion.div>
                                     )}
                                   </AnimatePresence>
                                 </div>
                               </motion.div>
                             )}
                           </AnimatePresence>

                           {/* Leaflet Map Integration */}
                           <div className="w-full h-full z-0 cursor-crosshair">
                             <MapContainer 
                               center={userCoords || [15.3647, 75.1240]} 
                               zoom={13} 
                               style={{ height: '100%', width: '100%' }} 
                               scrollWheelZoom={true} 
                               className="z-0" 
                             >
                               <RecenterMap coords={userCoords} />
                               <MapClickHandler onClick={handleMapClick} />
                               <TileLayer
                                 attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                               />
                               {/* Food Reports / Listings */}
                               {redistributionRequests?.map((report, i) => {
                                 const lat = parseFloat(report.latitude);
                                 const lng = parseFloat(report.longitude);
                                 if (isNaN(lat) || isNaN(lng)) return null;

                                 const distance = userCoords ? getDistance(userCoords[0], userCoords[1], lat, lng) : 0;
                                 
                                 return (
                                   <Marker 
                                     key={report.id || i} 
                                     position={[lat, lng]}
                                     icon={getMarkerIcon(report.severity)}
                                   >
                                     <Popup className="custom-popup">
                                       <div className="p-2 min-w-[200px]">
                                          <div className="flex items-center justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2">
                                              <div className={`w-2 h-2 rounded-full ${
                                                report.severity === 'Critical' ? 'bg-rose-500' : 
                                                report.severity === 'High' ? 'bg-orange-500' : 
                                                report.severity === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                                              }`} />
                                              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{report.severity} Priority</span>
                                            </div>
                                            {distance > 0 && (
                                              <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{distance.toFixed(1)}km away</span>
                                            )}
                                          </div>
                                          
                                          <h5 className="font-black text-sm mb-1">{report.title}</h5>
                                          <p className="text-xs text-gray-500 leading-snug mb-3">{report.description || 'No description provided.'}</p>
                                          
                                          <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                                            <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">{report.status}</span>
                                            <span className="text-[9px] font-bold text-gray-300">{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                          </div>

                                          <button 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleViewReportDetails(report);
                                            }}
                                            className="w-full mt-3 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                                          >
                                            View Details <ExternalLink size={10} />
                                          </button>
                                       </div>
                                     </Popup>
                                   </Marker>
                                 );
                               })}

                               {/* Nearby Partners (NGOs/Restaurants) */}
                               {nearbyPartners?.map((partner, i) => {
                                 if (!partner.latitude || !partner.longitude) return null;
                                 const distance = userCoords ? getDistance(userCoords[0], userCoords[1], partner.latitude, partner.longitude) : 0;
                                 
                                 const isOppositeRole = (userProfile?.category === 'restaurant' && partner.role === 'ngo') || 
                                                       (userProfile?.category === 'ngo' && partner.role === 'restaurant');

                                 if (!isOppositeRole) return null;

                                 const partnerIcon = L.divIcon({
                                   className: 'partner-icon',
                                   html: `<div style="background-color: ${partner.role === 'ngo' ? '#3b82f6' : '#10b981'}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.1);"></div>`,
                                   iconSize: [12, 12],
                                   iconAnchor: [6, 6]
                                 });

                                 return (
                                   <Marker 
                                     key={partner.id || i} 
                                     position={[partner.latitude, partner.longitude]}
                                     icon={partnerIcon}
                                   >
                                     <Popup>
                                       <div className="p-2 min-w-[150px]">
                                          <Badge className={`mb-2 ${partner.role === 'ngo' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                            {partner.role === 'ngo' ? 'Partner NGO' : 'Food Donor'}
                                          </Badge>
                                          <h5 className="font-black text-sm mb-0.5">{partner.organization_name || partner.full_name}</h5>
                                          <p className="text-[10px] font-bold text-gray-400 mb-2">{distance.toFixed(1)}km from your area</p>
                                          <button className="w-full py-1.5 border border-gray-100 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-50 transition-colors">
                                            Connect
                                          </button>
                                       </div>
                                     </Popup>
                                   </Marker>
                                 );
                               })}

                               {userCoords && (
                                 <Marker position={userCoords} icon={userLocationIcon}>
                                   <Popup>
                                     <div className="p-1">
                                       <p className="text-[10px] font-black uppercase tracking-widest">Your Location</p>
                                     </div>
                                   </Popup>
                                 </Marker>
                               )}

                               {clickedCoords && (
                                 <Marker position={clickedCoords} icon={getMarkerIcon('High')}>
                                   <Popup>
                                     <div className="p-1">
                                       <p className="text-[10px] font-black uppercase tracking-widest">Selected Report Point</p>
                                     </div>
                                   </Popup>
                                 </Marker>
                               )}

                             </MapContainer>
                          </div>

                          <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end z-[500]">
                             <div className="flex gap-2">
                                <Badge variant="primary" className="bg-black text-white hover:bg-black shadow-xl">Live Monitoring Active</Badge>
                                <Badge variant="neutral" className="bg-white/90 backdrop-blur-sm shadow-lg text-black">Hubli City Center</Badge>
                             </div>
                             <div className="flex flex-col gap-2">
                                <Button 
                                  onClick={() => detectUserLocation(false)} 
                                  variant="outline" 
                                  className={`bg-white/95 backdrop-blur-sm rounded-xl h-10 w-10 p-0 shadow-xl border-none hover:bg-white transition-all ${isLocating ? 'animate-pulse' : ''}`}
                                >
                                  <MapPinned size={18} className={isLocating ? 'text-emerald-500' : 'text-gray-600'} />
                                </Button>
                                <Button 
                                  onClick={() => setIsReportModalOpen(true)}
                                  className="h-10 px-4 rounded-xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[9px] shadow-xl hover:bg-emerald-700"
                                >
                                  List Surplus Food
                                </Button>
                             </div>
                          </div>
                        </Card>


                       {/* Side Feed Section */}
                       <Card className="p-8 border-gray-100 flex flex-col">
                          <div className="flex items-center justify-between mb-8">
                             <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Real-time Food Feed</h4>
                             <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                          </div>
                          
                          <div className="space-y-8 flex-1 overflow-y-auto max-h-[400px] no-scrollbar">
                             {redistributionRequests?.length > 0 ? redistributionRequests.map((report, i) => (
                                <div 
                                  key={report.id || i} 
                                  onClick={() => handleViewReportDetails(report)}
                                  className="relative pl-6 border-l-2 border-gray-50 last:border-transparent pb-8 last:pb-0 cursor-pointer group/item"
                                >
                                   <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ring-4 ring-white transition-transform group-hover/item:scale-125 ${
                                     report.status === 'Resolved' ? 'bg-emerald-500' :
                                     report.severity === 'Critical' ? 'bg-rose-500' :
                                     report.severity === 'High' ? 'bg-amber-500' : 'bg-blue-500'
                                   }`} />
                                   <div className="flex justify-between items-start mb-1">
                                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                        {new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                      <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                        report.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' :
                                        report.severity === 'Critical' ? 'bg-rose-50 text-rose-600' :
                                        report.severity === 'High' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                                      }`}>{report.status || 'Reported'}</span>
                                   </div>
                                   <p className="text-sm font-bold text-gray-800 leading-tight group-hover/item:text-black transition-colors">{report.description || report.location_name}</p>
                                   <div className="flex items-center gap-1 mt-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                      <span className="text-[8px] font-black uppercase tracking-widest text-emerald-600">View Report Details</span>
                                      <ChevronRight size={10} className="text-emerald-600" />
                                   </div>
                                </div>
                             )) : (
                               <div className="text-center py-10">
                                 <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No recent activity</p>
                               </div>
                             )}
                          </div>

                          <Button variant="outline" className="w-full mt-8 rounded-xl font-black text-[10px] uppercase tracking-widest py-6 border-gray-100">
                             Full Report Download
                          </Button>
                       </Card>
                    </div>
                  </div>
                )}

                {/* 6. Operations Tab */}
                {activeTab === 'operations' && (
                  <div className="max-w-7xl mx-auto space-y-12">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div className="max-w-2xl">
                         <h3 className="text-5xl font-black tracking-tighter mb-4">Logistics Operations</h3>
                         <p className="text-xl text-gray-400 font-medium tracking-tight">Real-time coordination of food redistribution missions and route optimizations.</p>
                      </div>
                      <div className="flex gap-3">
                         <Badge variant="primary" className="h-12 px-6 flex items-center">Live Monitoring</Badge>
                      </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                       <div className="lg:col-span-2 space-y-8">
                          <Card className="p-8">
                             <div className="flex items-center justify-between mb-8">
                                <h4 className="text-xl font-black tracking-tight">Active Missions</h4>
                                <Badge variant="success">{redistributionRequests.filter(r => r.status === 'Accepted' || r.status === 'Accepted').length} Ongoing</Badge>
                             </div>
                             <div className="space-y-4">
                                {redistributionRequests.length > 0 ? redistributionRequests.filter(r => r.status !== 'Resolved').slice(0, 5).map((req, idx) => (
                                   <div key={req.id || idx} className="p-6 bg-gray-50/50 rounded-2xl border border-gray-100 hover:border-black transition-all group">
                                      <div className="flex justify-between items-start mb-4">
                                         <div className="flex gap-4">
                                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm text-gray-400 group-hover:text-black transition-colors">
                                               <Truck size={20} />
                                            </div>
                                            <div>
                                               <h5 className="font-black text-sm">{req.title || 'Redistribution Task'}</h5>
                                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{req.location_name}</p>
                                            </div>
                                         </div>
                                         <Badge variant={req.severity === 'Critical' ? 'danger' : 'warning'}>{req.status || 'Pending'}</Badge>
                                      </div>
                                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                         <div className="flex -space-x-2">
                                            {[1,2,3].map(i => (
                                               <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[8px] font-black uppercase">P{i}</div>
                                            ))}
                                            <div className="w-8 h-8 rounded-full border-2 border-white bg-emerald-50 text-emerald-600 flex items-center justify-center text-[8px] font-black uppercase">+2</div>
                                         </div>
                                         <Button variant="ghost" className="h-8 px-3 py-0 text-[9px] font-black uppercase tracking-widest" onClick={() => handleViewReportDetails(req)}>Manage Route</Button>
                                      </div>
                                   </div>
                                )) : (
                                  <div className="py-20 text-center">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No active redistribution missions found.</p>
                                  </div>
                                )}
                             </div>
                          </Card>
                       </div>

                       <div className="space-y-8">
                          <Card className="p-8">
                             <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Optimization AI</h4>
                             <div className="space-y-6">
                                <div className="p-6 bg-emerald-600 rounded-3xl text-white shadow-xl shadow-emerald-100">
                                   <BrainCircuit className="mb-4" size={24} />
                                   <h5 className="font-black text-lg mb-2">Route Optimized</h5>
                                   <p className="text-xs font-medium text-emerald-100 leading-relaxed">AI has recalculated 4 active pickup routes to reduce travel time by 18%.</p>
                                </div>
                                <div className="p-6 bg-black rounded-3xl text-white shadow-xl shadow-black/10">
                                   <Activity className="mb-4 text-emerald-500" size={24} />
                                   <h5 className="font-black text-lg mb-2">Real-time Throughput</h5>
                                   <p className="text-xs font-medium text-gray-400 leading-relaxed">Network processing capacity is currently at 94% optimal efficiency.</p>
                                </div>
                             </div>
                          </Card>
                       </div>
                    </div>
                  </div>
                )}

                {/* 7. Settings Tab */}

                {activeTab === 'settings' && (
                  <div className="max-w-4xl mx-auto space-y-10">
                    <div className="text-center mb-10">
                       <h3 className="text-4xl font-black tracking-tighter mb-4">Platform Settings</h3>
                       <p className="text-gray-400 font-medium tracking-tight">Manage AI systems, redistribution preferences, logistics operations, and sustainability monitoring settings.</p>
                    </div>

                    <div className="space-y-6">
                      {/* Operational Alerts */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <RiNotificationFill size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">Real-Time Operational Alerts</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <SettingsToggle 
                            label="Redistribution Alerts" 
                            desc="Receive instant notifications when new surplus food is reported nearby."
                            enabled={userSettings?.redistribution_alerts}
                            onToggle={() => updateSetting('redistribution_alerts', !userSettings?.redistribution_alerts)}
                          />
                          <SettingsToggle 
                            label="Listing Notifications" 
                            desc="Get notified when an NGO accepts your food listing or requests a pickup."
                            enabled={userSettings?.listing_notifications}
                            onToggle={() => updateSetting('listing_notifications', !userSettings?.listing_notifications)}
                          />
                          <SettingsToggle 
                            label="Impact Reports" 
                            desc="Receive monthly summaries of your food redistribution impact."
                            enabled={userSettings?.impact_reports}
                            onToggle={() => updateSetting('impact_reports', !userSettings?.impact_reports)}
                          />
                          <SettingsToggle 
                            label="Logistics Tracking" 
                            desc="Real-time notifications for active food transit and pickup schedules."
                            enabled={userSettings?.logistics_tracking}
                            onToggle={() => updateSetting('logistics_tracking', !userSettings?.logistics_tracking)}
                          />
                        </div>
                      </Card>

                      {/* AI & Automation */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <BrainCircuit size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">AI & Automation Preference</h4>
                        </div>
                        <div className="space-y-4">
                          <SettingsToggle 
                            label="Classifier Auto-Analysis" 
                            desc="Automatically perform AI food quality analysis upon image upload."
                            enabled={userSettings?.ai_auto_analysis}
                            onToggle={() => updateSetting('ai_auto_analysis', !userSettings?.ai_auto_analysis)}
                          />
                          <SettingsToggle 
                            label="Real-Time Dashboard Updates" 
                            desc="Live stream data directly from the network without manual refresh."
                            enabled={userSettings?.realtime_updates}
                            onToggle={() => updateSetting('realtime_updates', !userSettings?.realtime_updates)}
                          />
                        </div>
                      </Card>

                      {/* Visibility & Theme */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <Layout size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">Display & Visibility</h4>
                        </div>
                        <div className="space-y-4">
                          <SettingsToggle 
                            label="Public Contribution Map" 
                            desc="Allow your redistribution activity to be visible on the public community impact map."
                            enabled={userSettings?.public_contributions}
                            onToggle={() => updateSetting('public_contributions', !userSettings?.public_contributions)}
                          />
                          <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl">
                             <div>
                                <h5 className="font-bold text-sm text-gray-900 mb-1">Operational Interface Theme</h5>
                                <p className="text-xs text-gray-400 font-medium">Select between High-Contrast Dark or Premium Light modes.</p>
                             </div>
                             <div className="flex bg-gray-200 p-1 rounded-xl">
                                <button 
                                  onClick={() => updateSetting('theme', 'light')}
                                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${userSettings?.theme === 'light' ? 'bg-white text-black shadow-sm' : 'text-gray-500'}`}
                                >
                                  Light
                                </button>
                                <button 
                                  onClick={() => updateSetting('theme', 'dark')}
                                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${userSettings?.theme === 'dark' ? 'bg-white text-black shadow-sm' : 'text-gray-500'}`}
                                >
                                  Dark
                                </button>
                             </div>
                          </div>
                        </div>
                      </Card>

                      <div className="flex justify-end pt-6">
                        <Button variant="danger" className="bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100 shadow-none">Reset to Default Settings</Button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
  );
};
