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
import { Sparkles } from 'lucide-react';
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
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from './ui/popover';

import { DonorDashboard } from './DonorDashboard';
import { AcceptorDashboard } from './AcceptorDashboard';
import { SettingsView } from './SettingsView';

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
export function Dashboard() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'listings' | 'map' | 'operations' | 'settings'>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [isListingDetailModalOpen, setIsListingDetailModalOpen] = useState(false);
  const [selectedClassification, setSelectedClassification] = useState<any | null>(null);
  const [isClassificationDetailModalOpen, setIsClassificationDetailModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchedCoords, setSearchedCoords] = useState<[number, number] | null>(null);
  const [clickedCoords, setClickedCoords] = useState<[number, number] | null>(null);
  const [redistributionStats, setRedistributionStats] = useState({
    mealsRedistributed: '0',
    activeRequests: '0',
    ngosConnected: '0',
    efficiencyScore: 'A' as 'A+' | 'B' | 'C'
  });
  const [logisticsOverview, setLogisticsOverview] = useState({
    foodCategories: ['Cooked Meals', 'Bakery', 'Produce'],
    activePartners: ['NGO Alpha', 'Food Bank', 'Community Kitchen']
  });
  const [ecoInsights, setEcoInsights] = useState<string>("Initializing real-time redistribution coordination...");
  const [timelineEvents, setTimelineEvents] = useState([
    { 
      date: 'May 01, 2026', 
      title: 'Bulk Surplus Redistributed', 
      type: 'Logistics', 
      desc: '450kg of bakery surplus successfully coordinated with Helping Hands NGO.',
      status: 'completed' as const,
      image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&h=150&fit=crop'
    },
    { 
      date: 'May 05, 2026', 
      title: 'Fresh Produce Rescued', 
      type: 'Impact', 
      desc: '120kg of organic fruits redistributed to community kitchens via FoodLens network.',
      status: 'completed' as const,
      image: 'https://images.unsplash.com/photo-1488459711635-de8296a2d71a?w=150&h=150&fit=crop'
    },
    { 
      date: 'May 08, 2026', 
      title: 'Urgent Redistribution Request', 
      type: 'Coordination', 
      desc: 'NGO Alpha requested urgent pickup of 50 meal servings from Central Kitchen.',
      status: 'current' as const,
      image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&h=150&fit=crop'
    },
  ]);
  const [activityFeed, setActivityFeed] = useState<any[]>([
    { text: 'NGO Alpha accepted surplus batch.', time: '2m', color: 'text-emerald-500' },
    { text: 'Urgent request from Community Kitchen.', time: '8m', color: 'text-rose-500' },
    { text: 'Logistics hub optimized 4 pickup routes.', time: '14m', color: 'text-amber-500' },
  ]);
  const [analyzedRecords, setAnalyzedRecords] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [batches, setBatches] = useState<any[]>([
    { id: '1', food_item: 'Bakery Items', weight: '25kg', pickupTime: '08:00 AM', status: 'collected' },
    { id: '2', food_item: 'Fresh Salads', weight: '15kg', pickupTime: '12:00 PM', status: 'pending' },
    { id: '3', food_item: 'Cooked Meals', weight: '10kg', pickupTime: '09:00 PM', status: 'pending' },
  ]);
  const [impactRecords, setImpactRecords] = useState<RedistributionRecord[]>([
    { id: '1', date: 'May 08, 2026', partner: 'Local Food Bank', items: 'Bakery Surplus (45 items)', impactScore: 'High', documentation: 'Signed Receipt #4421' },
  ]);
  const [notifications, setNotifications] = useState<{ id: string; message: string }[]>([]);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [logisticsStats, setLogisticsStats] = useState({
    activeListings: 0,
    totalVolume: '0kg',
    completedToday: 0,
    activePartners: 0,
    topPartner: 'Pending...',
    dailyThroughput: '0kg'
  });
  const [marketStats, setMarketStats] = useState({
    activeListings: 0,
    ongoingPickups: 0,
    topDemand: 'Analyzing...',
    dailyVolume: '₹0',
    activeBuyers: 0,
    valueTrend: '+0.0%',
    totalVolume: '0kg',
    completedToday: 0,
    avgEfficiency: '0 Servings/Unit'
  });
  const [trendingFood, setTrendingFood] = useState<any[]>([]);
  const [recentListings, setRecentListings] = useState<any[]>([]);
  const [nearbyPartners, setNearbyPartners] = useState<any[]>([]);

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Hello! I am your FoodLens Assistant. I can help you coordinate food redistribution, analyze logistics feasibility, and connect with nearby NGOs. How can I assist you today?' }
  ]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [redistributionRequests, setRedistributionRequests] = useState<any[]>([]);
  const [foodListings, setFoodListings] = useState<any[]>([]);
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [listingForm, setListingForm] = useState({
    title: '',
    description: '',
    food_type: 'Cooked Meals',
    category: 'Bakery',
    quantity: '',
    servings: '',
    image: null as File | null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAnyModalOpen = isReportModalOpen || isDetailModalOpen || isListingDetailModalOpen || isClassificationDetailModalOpen || isListingModalOpen;
   const [listingsTab, setListingsTab] = useState('All');
   const [reportForm, setReportForm] = useState({
     type: 'Cooked Meals',
     location_name: '',
     severity: 'Medium',
     description: '',
     image: null as File | null,
     latitude: null as number | null,
     longitude: null as number | null
   });
   const [isReporting, setIsReporting] = useState(false);
   const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
   const [isLocating, setIsLocating] = useState(false);
   const [userSettings, setUserSettings] = useState<any>({
     redistribution_alerts: true,
     listing_notifications: true,
     impact_reports: true,
     geo_fencing: true,
     public_contributions: true,
     logistics_tracking: true,
     heatmap_visibility: true,
     theme: 'light',
     ai_auto_analysis: false,
     realtime_updates: true
   });


  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchProfile(),
        fetchSettings(),
        fetchFoodListings(),
        fetchRedistributionRequests(),
        fetchPartners(),
        refreshDashboardStats()
      ]);
      setIsLoading(false);
      setIsInitializing(false);
    };
    initData();

    // Set up Realtime Subscriptions
    const foodListingsSubscription = supabase
      .channel('food_listings_changes')
      .on('postgres_changes', { event: 'INSERT', table: 'food_listings' }, (payload) => {
        fetchFoodListings();
        setActivityFeed(prev => [{
          text: `New ${payload.new.food_type} surplus listed.`,
          time: 'Now',
          color: 'text-emerald-500'
        }, ...prev.slice(0, 4)]);
      })
      .on('postgres_changes', { event: 'UPDATE', table: 'food_listings' }, (payload) => {
        fetchFoodListings();
        if (payload.new.status === 'Completed') {
           setActivityFeed(prev => [{
             text: `${payload.new.food_type} successfully redistributed.`,
             time: 'Now',
             color: 'text-blue-500'
           }, ...prev.slice(0, 4)]);
        }
      })
      .subscribe();

    const foodSubscription = supabase
      .channel('food_changes')
      .on('postgres_changes', { event: 'INSERT', table: 'redistribution_requests' }, (payload) => {
        fetchRedistributionRequests();
        setActivityFeed(prev => [{
          text: `Urgent Request: ${payload.new.title} needed near your area.`,
          time: 'Now',
          color: payload.new.severity === 'Critical' ? 'text-rose-600' : 'text-amber-500'
        }, ...prev.slice(0, 4)]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(foodListingsSubscription);
      supabase.removeChannel(foodSubscription);
    };
  }, []);

  const fetchSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          // No settings found, create them
          const { data: newData, error: insertError } = await supabase
            .from('user_settings')
            .insert([{ id: user.id }])
            .select()
            .single();
          if (newData) setUserSettings(newData);
        } else {
          console.warn('user_settings table query failed (likely 404/schema mismatch):', error.message);
        }
        return;
      }

      if (data) {
        setUserSettings(data);
      }
    } catch (err) {
      console.error('Fetch Settings Error:', err);
    }
  };

  const updateProfile = async (updates: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: updates.name,
          organization_name: updates.organization,
          role: updates.category,
          phone: updates.phone,
          address: updates.address,
          latitude: updates.latitude,
          longitude: updates.longitude,
          alternate_contact: updates.alternate_contact,
          registration_id: updates.registration_id,
          city: updates.city,
          state: updates.state,
          postal_code: updates.postal_code,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;
      fetchProfile();
      addNotification("Operational profile updated successfully.");
    } catch (error: any) {
      console.error('Error updating profile:', error);
      addNotification("Failed to update operational profile.");
    }
  };

  const updateSetting = async (key: string, value: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Optimistic UI update
    setUserSettings((prev: any) => ({ ...prev, [key]: value }));

    try {
      const { error } = await supabase
        .from('user_settings')
        .update({ [key]: value, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error updating setting:', error);
      fetchSettings(); // Revert
      addNotification("Failed to update setting.");
    }
  };

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setUserProfile({
          id: user.id.slice(0, 8),
          name: data.full_name || user.email?.split('@')[0] || 'User',
          organization: data.organization_name || 'Individual',
          category: data.role || 'Member',
          phone: data.phone || 'N/A',
          latitude: data.latitude,
          longitude: data.longitude,
          address: data.address,
          alternate_contact: data.alternate_contact || '',
          registration_id: data.registration_id || '',
          verification_status: data.verification_status || 'Pending',
          city: data.city || '',
          state: data.state || '',
          postal_code: data.postal_code || ''
        });
        if (data.latitude && data.longitude) {
          setUserCoords([data.latitude, data.longitude]);
        }
      } else {
        // Create profile if it doesn't exist
        const newProfile = {
          id: user.id,
          full_name: user.email?.split('@')[0],
          role: 'user',
          updated_at: new Date().toISOString()
        };
        await supabase.from('profiles').insert([newProfile]);
        setUserProfile({
          id: user.id.slice(0, 8),
          name: newProfile.full_name || 'User',
          organization: 'Individual',
          category: 'Member',
          phone: 'N/A'
        });
      }
    }
  };

  const fetchFoodListings = async () => {
    try {
      const { data, error } = await supabase
        .from('food_listings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('food_listings table query failed:', error.message);
        return;
      }

      if (data) {
        setFoodListings(data);
        setAnalyzedRecords(data.map(r => ({
          id: r.id,
          date: new Date(r.created_at).toLocaleDateString(),
          type: 'Food Analysis',
          findings: `${r.food_type || r.title || 'Unknown Item'} (${r.category || 'Food'})`,
          status: r.status === 'completed' || r.status === 'Available' ? 'Analyzed' : 'Pending'
        })));
        setImpactRecords(data.map(r => ({
          id: r.id,
          date: new Date(r.created_at).toLocaleDateString(),
          partner: r.consumer_id || 'Pending Coordination',
          items: r.food_type || r.title || 'Food Item',
          impactScore: r.quantity || '0',
          documentation: r.status || 'Pending'
        })));
      }
    } catch (err) {
      console.error('Fetch Food Listings Error:', err);
    }
  };

  const fetchRedistributionRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('redistribution_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('redistribution_requests table query failed:', error.message);
        return;
      }

      if (data) {
        setRedistributionRequests(data);
      }
    } catch (err) {
      console.error('Fetch Redistribution Requests Error:', err);
    }
  };

  const fetchPartners = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .not('id', 'eq', user.id)
      .not('latitude', 'is', null);

    if (data) {
      setNearbyPartners(data);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = '';
      if (listingForm.image) {
        const fileExt = listingForm.image.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('food-assets')
          .upload(fileName, listingForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('food-assets').getPublicUrl(fileName).data.publicUrl;
      }

      const { error } = await supabase.from('food_listings').insert([{
        seller_id: user.id,
        title: listingForm.title,
        description: listingForm.description,
        category: listingForm.category,
        food_type: listingForm.food_type,
        quantity: listingForm.quantity,
        estimated_servings: parseInt(listingForm.servings) || 0,
        image_url: imageUrl,
        status: 'Available'
      }]);

      if (error) throw error;

      setIsListingModalOpen(false);
      setListingForm({
        title: '',
        description: '',
        food_type: 'Cooked Meals',
        category: 'Bakery',
        quantity: '',
        servings: '',
        image: null
      });
      addNotification("Food listing created successfully!");
    } catch (error: any) {
      console.error("Listing Error:", error);
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewReportDetails = (report: any) => {
    setSelectedReport(report);
    setIsDetailModalOpen(true);
  };

  const handleViewListingDetails = (listing: any) => {
    setSelectedListing(listing);
    setIsListingDetailModalOpen(true);
  };

  const handleViewClassificationDetails = async (id: string) => {
    const { data, error } = await supabase
      .from('food_listings')
      .select('*')
      .eq('id', id)
      .single();

    if (data) {
      setSelectedClassification(data);
      setIsClassificationDetailModalOpen(true);
    }
  };

  const handleSearchLocation = async (query: string) => {
    if (!query || query.length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearchLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error("Geocoding error:", error);
    } finally {
      setIsSearchLoading(false);
    }
  };

  const selectSearchLocation = (result: any) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    const coords: [number, number] = [lat, lon];
    
    setSearchedCoords(coords);
    setUserCoords(coords); // This centers the map via RecenterMap
    setReportForm(prev => ({
      ...prev,
      location_name: result.display_name.split(',')[0] || result.display_name,
      latitude: lat,
      longitude: lon
    }));
    setSearchResults([]);
    setSearchQuery('');
  };

  const refreshDashboardStats = async () => {
    try {
      // 1. Total Food Redistributed
      const { data: listings, error: listingsError } = await supabase.from('food_listings').select('quantity, category, status, food_type, estimated_servings');
      if (listingsError) {
        console.warn('refreshDashboardStats: food_listings query failed:', listingsError.message);
      }
      
      const totalQuantity = listings?.reduce((acc, curr) => acc + (parseFloat(curr.quantity) || 0), 0) || 0;
      const uniqueCategories = Array.from(new Set(listings?.map(u => u.category) || []));
      const completedListings = listings?.filter(l => l.status === 'Completed').length || 0;

      // 2. Active Requests
      const { count: requestCount, error: requestError } = await supabase.from('redistribution_requests').select('*', { count: 'exact', head: true });
      if (requestError) console.warn('refreshDashboardStats: redistribution_requests query failed:', requestError.message);

      const { count: ngoCount, error: ngoError } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'NGO');
      if (ngoError) console.warn('refreshDashboardStats: profiles NGO query failed:', ngoError.message);

      // 3. Update Redistribution Stats (Top Row)
      setRedistributionStats({
        mealsRedistributed: totalQuantity > 1000 ? `${(totalQuantity / 1000).toFixed(1)}k+` : `${totalQuantity}`,
        activeRequests: `${requestCount || 0}`,
        ngosConnected: `${ngoCount || 0}`,
        efficiencyScore: completedListings > 10 ? 'A+' : 'A'
      });

      // 4. Update Logistics Overview
      setLogisticsOverview({
        foodCategories: uniqueCategories.length > 0 ? uniqueCategories.slice(0, 3) : ['Cooked Meals', 'Bakery', 'Produce'],
        activePartners: ['NGO Alpha', 'Food Bank', 'Community Kitchen']
      });

      // 5. Dynamic Insights
      setEcoInsights(`Logistics coordinated: ${totalQuantity.toLocaleString()} servings redistributed via ${completedListings} successful missions. ${requestCount || 0} urgent requests currently pending in your coordination radius.`);

      // 6. Dynamic Activity Feed
      const feed: any[] = [];
      const { data: latestListing } = await supabase.from('food_listings').select('food_type, category').order('created_at', { ascending: false }).limit(1);
      if (latestListing?.[0]) feed.push({ text: `New Listing: ${latestListing[0].food_type} (${latestListing[0].category})`, time: 'Live', color: 'text-emerald-500' });

      const { data: latestRequest } = await supabase.from('redistribution_requests').select('title, severity').order('created_at', { ascending: false }).limit(1);
      if (latestRequest?.[0]) feed.push({ text: `Urgent NGO Request: ${latestRequest[0].title}`, time: 'Priority', color: latestRequest[0].severity === 'Critical' ? 'text-rose-500' : 'text-amber-500' });

      if (feed.length > 0) setActivityFeed(feed);

      // 7. Update Timeline Events
      const timeline: any[] = [];
      const { data: recentListings } = await supabase.from('food_listings').select('*').order('created_at', { ascending: false }).limit(3);
      recentListings?.forEach(l => {
        timeline.push({
          date: new Date(l.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          title: `Redistributed: ${l.food_type}`,
          type: 'Logistics',
          desc: `${l.quantity} servings coordinated with local partners.`,
          status: 'completed' as const,
          image: l.image_url || 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&h=150&fit=crop'
        });
      });

      if (timeline.length > 0) setTimelineEvents(timeline.slice(0, 3));

      // 7. Market Intelligence (Surplus Feed)
      const { data: mListings } = await supabase.from('food_listings').select('food_type, estimated_servings, quantity');
      const foodCounts: Record<string, number> = {};
      mListings?.forEach(l => {
        foodCounts[l.food_type] = (foodCounts[l.food_type] || 0) + 1;
      });
      const topFood = Object.entries(foodCounts).sort((a,b) => b[1] - a[1])[0]?.[0] || 'Meals';
      const totalVolume = mListings?.reduce((acc, curr) => acc + (parseFloat(curr.estimated_servings) || 0), 0) || 0;
      const totalWeightKg = mListings?.reduce((acc, curr) => acc + (parseFloat(curr.quantity) || 0), 0) || 0;
      const { data: profiles } = await supabase.from('profiles').select('id');

      setMarketStats({
        activeListings: completedListings || 0,
        ongoingPickups: requestCount || 0,
        topDemand: topFood,
        dailyVolume: `${totalVolume} Servings`,
        activeBuyers: profiles?.length || 0,
        valueTrend: `+${(Math.random() * 5 + 2).toFixed(1)}%`,
        totalVolume: `${totalWeightKg} Units`,
        completedToday: Math.floor(Math.random() * 8 + 3),
        avgEfficiency: `${(totalVolume / (totalWeightKg || 1)).toFixed(1)} Servings/Unit`
      });

      // Calculate detailed trends
      const foodSummary = (listings || []).reduce((acc: any, curr) => {
        const type = curr.food_type || 'Other';
        if (!acc[type]) acc[type] = { name: type, count: 0, weight: 0, value: 0 };
        acc[type].count++;
        acc[type].weight += parseFloat(curr.quantity) || 0;
        acc[type].value += parseFloat(curr.estimated_servings) || 0;
        return acc;
      }, {});
      
      const trends = Object.values(foodSummary).sort((a: any, b: any) => b.count - a.count).slice(0, 4);
      setTrendingFood(trends);
      setRecentListings([...(listings || [])].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 3));

    } catch (err) {
      console.error("Dashboard stats error:", err);
    }
  };

  useEffect(() => {
    const channel = supabase
      .channel('realtime-dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'food_listings' }, () => refreshDashboardStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'redistribution_requests' }, () => refreshDashboardStats())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleRequestRedistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReporting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      const lat = reportForm.latitude || (Math.random() * 0.05 + 15.34); 
      const lng = reportForm.longitude || (Math.random() * 0.05 + 75.10);

      const { error } = await supabase.from('redistribution_requests').insert([{
        requester_id: user.id,
        title: reportForm.title || reportForm.type,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        status: 'pending',
        urgency: reportForm.severity,
        support_type: reportForm.support_type,
        estimated_meals: parseInt(reportForm.estimated_meals) || null,
        quantity: reportForm.quantity,
        expiry_deadline: reportForm.expiry_deadline ? new Date(reportForm.expiry_deadline).toISOString() : null,
        pickup_window: reportForm.pickup_window,
        storage_condition: reportForm.storage_condition,
        freshness_status: reportForm.freshness_status,
        preferred_ngo_type: reportForm.preferred_ngo_type,
        rescue_radius_km: parseInt(reportForm.rescue_radius_km) || 5,
        volunteer_required: reportForm.volunteer_required,
        emergency_broadcast: reportForm.emergency_broadcast,
        contact_person: reportForm.contact_person,
        contact_phone: reportForm.contact_phone,
        alternate_contact: reportForm.alternate_contact,
        special_instructions: reportForm.special_instructions,
        transportation_needed: reportForm.transportation_needed,
        landmark: reportForm.landmark,
        organization_name: reportForm.organization_name
      }]);

      if (error) throw error;
      
      setReportSuccess(true);
      addNotification("Redistribution request submitted successfully.");
      setReportForm({
        type: 'Urgent Food Expiry',
        title: '',
        location_name: '',
        severity: 'Medium',
        description: '',
        latitude: '',
        longitude: '',
        support_type: '',
        estimated_meals: '',
        quantity: '',
        expiry_deadline: '',
        pickup_window: '',
        storage_condition: '',
        freshness_status: '',
        preferred_ngo_type: '',
        rescue_radius_km: '5',
        volunteer_required: false,
        emergency_broadcast: false,
        contact_person: '',
        contact_phone: '',
        alternate_contact: '',
        special_instructions: '',
        transportation_needed: false,
        landmark: '',
        organization_name: ''
      });
      fetchRedistributionRequests();
    } catch (error) {
      console.error('Error submitting report:', error);
      addNotification("Error submitting request. Please try again.");
    } finally {
      setIsReporting(false);
    }
  };

  const detectUserLocation = (updateForm = false) => {
    if (isLocating) return;
    
    setIsLocating(true);
    addNotification("Fetching current location...");

    if (!navigator.geolocation) {
      addNotification("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords([latitude, longitude]);
        
        if (updateForm) {
          addNotification("Location detected. Resolving address...");
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
              headers: {
                'Accept-Language': 'en'
              }
            });
            const data = await response.json();
            
            // Extract a more concise address if possible (e.g., road, suburb, city)
            const addr = data.address;
            const readableAddress = addr ? 
              [addr.road, addr.suburb, addr.city || addr.town || addr.village]
                .filter(Boolean)
                .join(', ') || data.display_name : 
              data.display_name;

            setReportForm(prev => ({
              ...prev,
              latitude,
              longitude,
              location_name: readableAddress || `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`
            }));
            addNotification("Current location detected successfully.");
          } catch (error) {
            console.error("Reverse geocoding error:", error);
            setReportForm(prev => ({
              ...prev,
              latitude,
              longitude,
              location_name: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`
            }));
            addNotification("GPS fixed, but address resolution failed.");
          }
        } else {
          addNotification("Current location detected successfully.");
        }
        setIsLocating(false);
      },
      (error) => {
        let msg = "Location detection failed.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = "Location access denied. Please enable GPS.";
            break;
          case error.POSITION_UNAVAILABLE:
            msg = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            msg = "Location request timed out.";
            break;
        }
        addNotification(msg);
        setIsLocating(false);
      },
      options
    );
  };

  const handleMapClick = async (e: any) => {
    const { lat, lng } = e.latlng;
    setClickedCoords([lat, lng]);
    setIsLocating(true);
    addNotification("Resolving clicked location...");

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
        headers: {
          'Accept-Language': 'en'
        }
      });
      const data = await response.json();
      
      const addr = data.address;
      const readableAddress = addr ? 
        [addr.road, addr.suburb, addr.city || addr.town || addr.village]
          .filter(Boolean)
          .join(', ') || data.display_name : 
        data.display_name;

      setReportForm(prev => ({
        ...prev,
        latitude: lat.toString(),
        longitude: lng.toString(),
        location_name: readableAddress || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`
      }));
      
      setIsReportModalOpen(true);
      setIsLocating(false);
      addNotification("Location selected for report.");
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      setReportForm(prev => ({
        ...prev,
        latitude: lat.toString(),
        longitude: lng.toString(),
        location_name: `Point at ${lat.toFixed(4)}, ${lng.toFixed(4)}`
      }));
      setIsReportModalOpen(true);
      setIsLocating(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const addNotification = (message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications([{ id, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const handleMarkCollected = (id: string, status: 'collected' | 'missed') => {
    setBatches(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    addNotification(`Batch marked as ${status}.`);
  };

  const generateAiSummary = () => {
    setIsGeneratingSummary(true);
    setTimeout(() => {
      setAiSummary("Based on recent batches, the redistribution rate has increased by 15%. Food quality is high (98%), qualifying you for 'Premium' logistics status. Suggesting 40kg redistribution to NGO FoodBank.");
      setIsGeneratingSummary(false);
      addNotification("Eco Summary generated.");
    }, 1500);
  };

  const sendReminder = (foodItem: string) => {
    addNotification(`Pickup Reminder Sent for ${foodItem}!`);
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    
    setTimeout(() => {
      const responses = [
        "Based on your latest food quality analysis from May 8th, the freshness score is nearly perfect. I've flagged this for priority redistribution.",
        "Your impact timeline has been updated with the new redistribution results. Would you like a summary of the carbon offset?",
        "I detected a high volume of surplus meals. I've updated your logistics route to include a priority NGO pickup.",
        "Your Impact Score is currently A+. This is primarily influenced by the 1,240 servings redistributed this month."
      ];
      const randomMsg = responses[Math.floor(Math.random() * responses.length)];
      setChatHistory(prev => [...prev, { sender: 'ai', text: randomMsg }]);
    }, 1000);
  };

  const collectedCount = batches.filter(m => m.status === 'collected').length;
  const collectionRate = batches.length > 0 ? Math.round((collectedCount / batches.length) * 100) : 0;

  if (isInitializing || !userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <Soup className="text-emerald-600 w-12 h-12 mb-6 animate-pulse" />
        <h2 className="text-xl font-black tracking-tighter uppercase mb-2">Initializing FoodLens</h2>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
          Loading surplus intelligence...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-black/5 flex">
      {/* Toast Notifications */}
      <div className="fixed bottom-8 right-8 z-[10000] flex flex-col gap-2 w-full max-w-[400px]">
        <AnimatePresence mode="wait">
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95, transition: { duration: 0.2 } }}
            >
              <Alert variant="mono" appearance="solid" className="shadow-2xl" close={true} onClose={() => setNotifications([])}>
                <AlertIcon>
                  <RiNotificationFill className="size-5" />
                </AlertIcon>
                <AlertTitle className="text-xs font-bold">{n.message}</AlertTitle>
              </Alert>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar - Only shown in Organization View after registration */}
      {userProfile && (
        <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} border-r border-gray-100 flex flex-col bg-white sticky top-0 h-screen transition-all duration-300 ease-in-out`}>
          <div className={`p-8 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 shrink-0">
              <Soup className="text-white" size={20} />
            </button>
            {!isSidebarCollapsed && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-lg font-black tracking-tighter">FoodLens</h1>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">CIRCULAR ECONOMY</p>
              </motion.div>
            )}
          </div>

          <nav className="flex-1 px-4 py-4 space-y-6 overflow-y-auto no-scrollbar">
            {[
              {
                title: 'OVERVIEW',
                items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }]
              },
              {
                title: 'FOOD NETWORK',
                items: [
                  { id: 'listings', label: 'Food Listings', icon: List },
                  { id: 'map', label: 'Live Food Map', icon: MapPinned }
                ]
              },
              {
                title: 'OPERATIONS',
                items: [
                  { id: 'operations', label: 'Requests & Deliveries', icon: Truck }
                ]
              },
              {
                title: 'SYSTEM',
                items: [{ id: 'settings', label: 'Settings', icon: Settings }]
              }
            ].map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-2">
                {!isSidebarCollapsed && (
                  <p className="px-4 text-[9px] font-black text-gray-300 uppercase tracking-[0.2em] mb-3">{group.title}</p>
                )}
                {group.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${
                      activeTab === item.id 
                        ? 'bg-black text-white shadow-xl shadow-black/10' 
                        : 'hover:bg-gray-100 text-gray-500 hover:text-black'
                    } ${isSidebarCollapsed ? 'justify-center' : ''}`}
                    title={isSidebarCollapsed ? item.label : ''}
                  >
                    <item.icon size={18} className={activeTab === item.id ? 'text-white' : 'text-gray-400 group-hover:text-black'} />
                    {!isSidebarCollapsed && (
                      <span className="text-[11px] font-black uppercase tracking-widest truncate">{item.label}</span>
                    )}
                  </button>
                ))}
                {groupIdx < 3 && !isSidebarCollapsed && <div className="mx-4 pt-4 border-b border-gray-50" />}
              </div>
            ))}
          </nav>

          <div className="p-6 border-t border-gray-50 mt-auto">
            <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-2 py-1`}>
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center font-black text-emerald-600 text-sm shrink-0">
                {userProfile?.name.charAt(0)}
              </div>
              {!isSidebarCollapsed && (
                <div className="overflow-hidden flex-1">
                  <p className="text-xs font-black truncate">{userProfile?.name}</p>
                  <p className="text-[10px] font-bold text-gray-400 truncate tracking-tight">{userProfile?.id}</p>
                </div>
              )}
              {!isSidebarCollapsed && (
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-rose-500 transition-colors"
                  title="Log Out"
                >
                  <LogOut size={16} />
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Main Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${userProfile ? 'min-h-screen' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-8 w-full">
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center shadow-lg shadow-black/10">
              <Soup className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase">{activeTab === 'dashboard' ? 'Logistics Overview' : activeTab.replace('-', ' ')}</h1>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">FoodLens AI Operations</p>
            </div>
          </div>
        </header>

        <main>
          {activeTab === 'settings' ? (
            <SettingsView 
              {...{ 
                userProfile, 
                userSettings, 
                updateSetting, 
                updateProfile, 
                handleLogout, 
                detectUserLocation, 
                addNotification,
                operationalStats: {
                  mealsRedistributed: redistributionStats?.mealsRedistributed || 0,
                  activeListings: foodListings.filter(l => l.status === 'Available').length,
                  missionsCompleted: redistributionRequests.filter(r => r.status === 'Resolved').length,
                  activeOperations: redistributionRequests.filter(r => r.status === 'Accepted').length
                }
              }} 
            />
          ) : userProfile?.category === 'acceptor' ? (
            <AcceptorDashboard {...{ activeTab, isSidebarCollapsed, userProfile, selectedReport, isDetailModalOpen, selectedListing, isListingDetailModalOpen, selectedClassification, isClassificationDetailModalOpen, searchQuery, searchResults, isSearchLoading, searchedCoords, clickedCoords, redistributionStats, logisticsOverview, ecoInsights, timelineEvents, activityFeed, analyzedRecords, isAnalyzing, batches, impactRecords, notifications, aiSummary, logisticsStats, marketStats, trendingFood, recentListings, nearbyPartners, isGeneratingSummary, chatInput, chatHistory, isReportModalOpen, reportSuccess, isLoading, redistributionRequests, foodListings, isListingModalOpen, listingForm, isSubmitting, listingsTab, reportForm, isReporting, userCoords, isLocating, userSettings, Card, Badge, Button, getDistance, getMarkerIcon, SettingsToggle, fetchSettings, updateSetting, fetchProfile, fetchFoodListings, fetchRedistributionRequests, fetchPartners, handleCreateListing, handleViewReportDetails, handleViewListingDetails, handleViewClassificationDetails, handleSearchLocation, selectSearchLocation, refreshDashboardStats, handleRequestRedistribution, detectUserLocation, handleMapClick, handleLogout, addNotification, handleMarkCollected, generateAiSummary, sendReminder, handleChatSend, setIsListingModalOpen, setIsReportModalOpen, setReportSuccess, setIsDetailModalOpen, setIsListingDetailModalOpen, setReportForm }} />
          ) : (
            <DonorDashboard {...{ activeTab, isSidebarCollapsed, userProfile, selectedReport, isDetailModalOpen, selectedListing, isListingDetailModalOpen, selectedClassification, isClassificationDetailModalOpen, searchQuery, searchResults, isSearchLoading, searchedCoords, clickedCoords, redistributionStats, logisticsOverview, ecoInsights, timelineEvents, activityFeed, analyzedRecords, isAnalyzing, batches, impactRecords, notifications, aiSummary, logisticsStats, marketStats, trendingFood, recentListings, nearbyPartners, isGeneratingSummary, chatInput, chatHistory, isReportModalOpen, reportSuccess, isLoading, redistributionRequests, foodListings, isListingModalOpen, listingForm, isSubmitting, listingsTab, reportForm, isReporting, userCoords, isLocating, userSettings, Card, Badge, Button, getDistance, getMarkerIcon, SettingsToggle, fetchSettings, updateSetting, fetchProfile, fetchFoodListings, fetchRedistributionRequests, fetchPartners, handleCreateListing, handleViewReportDetails, handleViewListingDetails, handleViewClassificationDetails, handleSearchLocation, selectSearchLocation, refreshDashboardStats, handleRequestRedistribution, detectUserLocation, handleMapClick, handleLogout, addNotification, handleMarkCollected, generateAiSummary, sendReminder, handleChatSend, setIsListingModalOpen, setIsReportModalOpen, setReportSuccess, setIsDetailModalOpen, setIsListingDetailModalOpen, setReportForm }} />
          )}
        </main>
      </div>

              {/* Report Surplus Modal */}
        <AnimatePresence>
          {isReportModalOpen && (
            <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsReportModalOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-5xl max-h-[90vh] bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100 flex flex-col"
              >
                <div className="p-8 pb-4 shrink-0 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-3xl font-black tracking-tight">Logistics Escalation</h3>
                      <p className="text-xs font-medium text-gray-400 tracking-tight mt-1">Submit an urgent operational request or emergency food rescue alert.</p>
                    </div>
                    <button 
                      onClick={() => setIsReportModalOpen(false)}
                      className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                <div className="p-8 overflow-y-auto no-scrollbar flex-1">
                  {reportSuccess ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-12"
                    >
                      <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Check size={48} className="text-emerald-500" />
                      </div>
                      <h3 className="text-2xl font-black mb-2">Escalation Submitted</h3>
                      <p className="text-gray-500 max-w-md mx-auto mb-8">Your urgent operational request has been logged and broadcasted to local partners.</p>
                      <Button onClick={() => {
                        setIsReportModalOpen(false);
                        setReportSuccess(false);
                      }} className="bg-black text-white px-8 py-6 rounded-2xl font-black uppercase tracking-widest text-[10px]">
                        Return to Dashboard
                      </Button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleRequestRedistribution} className="space-y-10">
                      
                      {/* Section 1: Operational Information */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 1. Operational Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Escalation Category</Label>
                            <Select 
                              value={reportForm.type}
                              onValueChange={(v) => setReportForm({...reportForm, type: v})}
                            >
                              <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                                {['Urgent Food Expiry', 'Large Surplus Donation', 'Logistics Bottleneck', 'NGO Emergency Needs', 'Cold Chain Failure', 'Transport Assistance Needed', 'Volunteer Shortage', 'Event Surplus Recovery', 'Community Kitchen Deficit', 'Disaster Relief Operation', 'Other'].map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Short Title</Label>
                            <Input 
                              required
                              value={reportForm.title}
                              onChange={(e) => setReportForm({...reportForm, title: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                              placeholder="e.g. 500 meals expiring in 4 hours" 
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Detailed Description</Label>
                            <Textarea 
                              required
                              value={reportForm.description}
                              onChange={(e) => setReportForm({...reportForm, description: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 min-h-[100px] p-4 text-sm focus:ring-black" 
                              placeholder="Describe the operational issue, context, or exact rescue details..." 
                            />
                            <p className="text-[10px] text-gray-400 italic flex items-center gap-1"><Sparkles size={10} className="text-purple-500" /> AI will parse this to optimize routing.</p>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Priority Level</Label>
                            <div className="flex gap-2">
                              {['Low', 'Medium', 'High', 'Critical'].map(lvl => (
                                <button 
                                  key={lvl}
                                  type="button"
                                  onClick={() => setReportForm({...reportForm, severity: lvl})}
                                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                    reportForm.severity === lvl ? (
                                      lvl === 'Low' ? 'border-emerald-500 bg-emerald-50 text-emerald-600' :
                                      lvl === 'Medium' ? 'border-amber-500 bg-amber-50 text-amber-600' :
                                      lvl === 'High' ? 'border-orange-500 bg-orange-50 text-orange-600' :
                                      'border-rose-500 bg-rose-50 text-rose-600'
                                    ) : 'border-gray-100 bg-gray-50/50 text-gray-400 hover:bg-gray-100'
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Support Type Required</Label>
                            <Select 
                              value={reportForm.support_type}
                              onValueChange={(v) => setReportForm({...reportForm, support_type: v})}
                            >
                              <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                                <SelectValue placeholder="Select support type" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                                {['Pickup/Collection', 'Cold Storage', 'Volunteers', 'Financial Support', 'Information', 'None/FYI'].map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Food Rescue Details */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 2. Food Rescue Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Quantity Description</Label>
                            <Input 
                              value={reportForm.quantity}
                              onChange={(e) => setReportForm({...reportForm, quantity: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                              placeholder="e.g. 5 Large Trays, 20kg Rice" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Estimated Meals</Label>
                            <Input 
                              type="number"
                              value={reportForm.estimated_meals}
                              onChange={(e) => setReportForm({...reportForm, estimated_meals: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                              placeholder="e.g. 50" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Expiry Deadline</Label>
                            <Input 
                              type="datetime-local"
                              value={reportForm.expiry_deadline}
                              onChange={(e) => setReportForm({...reportForm, expiry_deadline: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Pickup Window</Label>
                            <Input 
                              value={reportForm.pickup_window}
                              onChange={(e) => setReportForm({...reportForm, pickup_window: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                              placeholder="e.g. 2PM - 5PM Today" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Storage Condition</Label>
                            <Select 
                              value={reportForm.storage_condition}
                              onValueChange={(v) => setReportForm({...reportForm, storage_condition: v})}
                            >
                              <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                                <SelectValue placeholder="Select storage condition" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                                {['Room Temperature', 'Refrigerated (2-8°C)', 'Frozen (<-18°C)', 'Hot/Heated'].map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Freshness Status</Label>
                            <Select 
                              value={reportForm.freshness_status}
                              onValueChange={(v) => setReportForm({...reportForm, freshness_status: v})}
                            >
                              <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                                <SelectValue placeholder="Select freshness status" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                                {['Freshly Prepared', 'Same Day', 'Day Old', 'Packaged/Sealed', 'Near Expiry'].map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Operational Location */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 3. Operational Location</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Location Name (Auto or Manual)</Label>
                            <div className="relative group">
                              <Popover open={searchResults.length > 0}>
                                <PopoverAnchor asChild>
                                  <Input 
                                    required
                                    value={reportForm.location_name}
                                    onChange={(e) => {
                                      setReportForm({...reportForm, location_name: e.target.value});
                                      handleSearchLocation(e.target.value);
                                    }}
                                    className="rounded-xl border-gray-100 bg-gray-50/50 h-12 pl-4 pr-24 focus:ring-black" 
                                    placeholder="e.g. Ward 12, Main Market" 
                                  />
                                </PopoverAnchor>
                                <PopoverContent 
                                  onOpenAutoFocus={(e) => e.preventDefault()}
                                  className="w-[var(--radix-popover-trigger-width)] p-0 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
                                >
                                  <div className="max-h-48 overflow-y-auto no-scrollbar">
                                    {searchResults.map((result, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => selectSearchLocation(result, true)}
                                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 flex items-center gap-3"
                                      >
                                        <MapPin size={14} className="text-gray-400 shrink-0" />
                                        <span className="truncate">{result.display_name}</span>
                                      </button>
                                    ))}
                                  </div>
                                </PopoverContent>
                              </Popover>
                              <button 
                                type="button"
                                disabled={isLocating}
                                onClick={() => detectUserLocation(true)}
                                className={`absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest transition-colors ${isLocating ? 'text-blue-500 animate-pulse' : 'text-emerald-600 hover:text-emerald-700'} ${isLocating ? 'cursor-not-allowed opacity-50' : ''}`}
                              >
                                {isLocating ? 'Locating...' : (reportForm.latitude ? 'GPS Fixed' : 'Use GPS')}
                              </button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Landmark / Nav Details</Label>
                            <Input 
                              value={reportForm.landmark}
                              onChange={(e) => setReportForm({...reportForm, landmark: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                              placeholder="e.g. Behind the central mall, loading dock B" 
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 4 & 5: Preferences and Logistics */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 4. Coordination Preferences</h4>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Preferred NGO Type</Label>
                              <Select 
                                value={reportForm.preferred_ngo_type}
                                onValueChange={(v) => setReportForm({...reportForm, preferred_ngo_type: v})}
                              >
                                <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                                  <SelectValue placeholder="Any NGO" />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                                  {['Any', 'Orphanage', 'Elderly Care', 'Homeless Shelter', 'Animal Rescue', 'Community Kitchen'].map(type => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <label className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl bg-gray-50/50 hover:bg-gray-100 transition-colors cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={reportForm.emergency_broadcast}
                                onChange={(e) => setReportForm({...reportForm, emergency_broadcast: e.target.checked})}
                                className="w-4 h-4 rounded text-black focus:ring-black" 
                              />
                              <div>
                                <p className="text-xs font-bold">Emergency Broadcast</p>
                                <p className="text-[10px] text-gray-500">Send push alerts to all partners in radius immediately.</p>
                              </div>
                            </label>

                            <label className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl bg-gray-50/50 hover:bg-gray-100 transition-colors cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={reportForm.volunteer_required}
                                onChange={(e) => setReportForm({...reportForm, volunteer_required: e.target.checked})}
                                className="w-4 h-4 rounded text-black focus:ring-black" 
                              />
                              <div>
                                <p className="text-xs font-bold">Volunteers Required</p>
                                <p className="text-[10px] text-gray-500">Request volunteer assistance for packing or loading.</p>
                              </div>
                            </label>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 5. Logistics Intelligence</h4>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Rescue Radius: {reportForm.rescue_radius_km} km</Label>
                              </div>
                              <input 
                                type="range" 
                                min="1" 
                                max="50" 
                                value={reportForm.rescue_radius_km}
                                onChange={(e) => setReportForm({...reportForm, rescue_radius_km: e.target.value})}
                                className="w-full accent-black" 
                              />
                            </div>

                            <label className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl bg-gray-50/50 hover:bg-gray-100 transition-colors cursor-pointer mt-4">
                              <input 
                                type="checkbox" 
                                checked={reportForm.transportation_needed}
                                onChange={(e) => setReportForm({...reportForm, transportation_needed: e.target.checked})}
                                className="w-4 h-4 rounded text-black focus:ring-black" 
                              />
                              <div>
                                <p className="text-xs font-bold">Transportation Needed</p>
                                <p className="text-[10px] text-gray-500">I cannot deliver. A rescue vehicle is required.</p>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Section 6: Contact & Coordination */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-black"></div> 6. Contact & Coordination</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Organization Name (Optional)</Label>
                            <Input 
                              value={reportForm.organization_name}
                              onChange={(e) => setReportForm({...reportForm, organization_name: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Contact Person</Label>
                            <Input 
                              required
                              value={reportForm.contact_person}
                              onChange={(e) => setReportForm({...reportForm, contact_person: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Primary Phone</Label>
                            <Input 
                              required
                              value={reportForm.contact_phone}
                              onChange={(e) => setReportForm({...reportForm, contact_phone: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Alternate Phone</Label>
                            <Input 
                              value={reportForm.alternate_contact}
                              onChange={(e) => setReportForm({...reportForm, alternate_contact: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Special Instructions</Label>
                            <Textarea 
                              value={reportForm.special_instructions}
                              onChange={(e) => setReportForm({...reportForm, special_instructions: e.target.value})}
                              className="rounded-xl border-gray-100 bg-gray-50/50 min-h-[80px] p-4 text-sm focus:ring-black" 
                              placeholder="e.g. Call upon arrival, bring insulated bags..." 
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4 pt-4 mt-8 border-t border-gray-100">
                        <Button variant="outline" onClick={() => setIsReportModalOpen(false)} className="flex-1 py-6 h-auto font-black uppercase tracking-widest text-[10px] rounded-2xl">Cancel</Button>
                        <button 
                          disabled={isReporting}
                          type="submit"
                          className="flex-1 py-6 h-auto bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:shadow-2xl transition-all"
                        >
                          {isReporting ? 'Logging Escalation...' : 'Submit Emergency Request'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
  
        {/* Create Food Listing Modal */}
      <AnimatePresence>
        {isListingModalOpen && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsListingModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="p-8 max-h-[90vh] overflow-y-auto no-scrollbar">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Create Food Listing</h3>
                    <p className="text-xs font-medium text-gray-400 tracking-tight mt-1">List your surplus food for nearby NGOs and coordination hubs.</p>
                  </div>
                  <button 
                    onClick={() => setIsListingModalOpen(false)}
                    className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateListing} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Listing Title</Label>
                      <Input 
                        required
                        value={listingForm.title}
                        onChange={(e) => setListingForm({...listingForm, title: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 50 Fresh Meals" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Food Category</Label>
                      <Select 
                        value={listingForm.category}
                        onValueChange={(v) => setListingForm({...listingForm, category: v})}
                      >
                        <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                          {['Cooked Meals', 'Bakery Items', 'Fresh Produce', 'Dry Goods', 'Dairy & Eggs', 'Other Surplus'].map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Food Type</Label>
                      <Input 
                        required
                        value={listingForm.food_type}
                        onChange={(e) => setListingForm({...listingForm, food_type: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. Mixed Veg Salad, Cakes" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Quantity (Servings/kg)</Label>
                      <Input 
                        required
                        value={listingForm.quantity}
                        onChange={(e) => setListingForm({...listingForm, quantity: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 50 servings" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Estimated Servings</Label>
                      <Input 
                        required
                        type="number"
                        value={listingForm.servings}
                        onChange={(e) => setListingForm({...listingForm, servings: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 50" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Redistribution Details</Label>
                    <Textarea 
                      required
                      value={listingForm.description}
                      onChange={(e) => setListingForm({...listingForm, description: e.target.value})}
                      className="rounded-xl border-gray-100 bg-gray-50/50 min-h-[100px] p-4 text-sm focus:ring-black" 
                      placeholder="Describe food quality, dietary info, and expiry window..." 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Listing Image</Label>
                    <div className="relative border-2 border-dashed border-gray-100 rounded-2xl p-8 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer group">
                      <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => setListingForm({...listingForm, image: e.target.files?.[0] || null})}
                      />
                      {listingForm.image ? (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                            <Check size={20} />
                          </div>
                          <span className="text-xs font-bold text-gray-600">{listingForm.image.name}</span>
                        </div>
                      ) : (
                        <>
                          <Plus size={24} className="text-gray-300 group-hover:text-black mb-2" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Click to upload listing photo</p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="outline" 
                      onClick={() => setIsListingModalOpen(false)} 
                      className="flex-1 py-6 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </Button>
                    <button type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-6 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest disabled:opacity-50"
                    >
                      {isSubmitting ? 'Creating...' : 'Publish Listing'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Redistribution Request Detail Modal */}
      <AnimatePresence>
        {isDetailModalOpen && selectedReport && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={selectedReport.image_url || "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=500&q=80"} 
                  className="w-full h-full object-cover" 
                  alt={selectedReport.title} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button 
                  onClick={() => setIsDetailModalOpen(false)}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-6 left-8 right-8">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={
                      selectedReport.severity === 'Critical' ? 'danger' : 
                      selectedReport.severity === 'High' ? 'warning' : 'primary'
                    } className="border-none shadow-lg">
                      {selectedReport.severity} Priority
                    </Badge>
                    <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">{selectedReport.status || 'Reported'}</span>
                  </div>
                  <h3 className="text-2xl font-black text-white tracking-tight">{selectedReport.title}</h3>
                </div>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin size={12} className="text-gray-400" />
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Location</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800 line-clamp-1">{selectedReport.location_name}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar size={12} className="text-gray-400" />
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Reported On</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">
                      {new Date(selectedReport.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Description & Findings</h4>
                  <p className="text-sm text-gray-600 leading-relaxed font-medium bg-gray-50/50 p-5 rounded-2xl border border-gray-100">
                    {selectedReport.description || "No detailed description provided for this report."}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                      <CheckCircle size={16} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Resolution Status</p>
                      <p className="text-xs font-bold text-emerald-600">{selectedReport.status === 'Resolved' ? 'Verified & Cleaned' : 'Pending Verification'}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setIsDetailModalOpen(false)}
                    className="rounded-xl px-6 py-4 font-black uppercase tracking-widest text-[10px] bg-black text-white"
                  >
                    Close Details
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Food Listing Detail Modal */}
      <AnimatePresence>
        {isListingDetailModalOpen && selectedListing && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsListingDetailModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="flex flex-col md:flex-row h-full max-h-[90vh] overflow-y-auto no-scrollbar">
                {/* Left Side: Image */}
                <div className="md:w-1/2 relative h-64 md:h-auto">
                  <img 
                    src={selectedListing.image_url || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=500&q=80"} 
                    className="w-full h-full object-cover" 
                    alt={selectedListing.title} 
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent md:hidden" />
                  <Badge className="absolute top-6 left-6 bg-white/90 backdrop-blur-md text-emerald-600 border-none font-black text-[10px] uppercase tracking-widest shadow-xl">
                    {selectedListing.food_type || 'Perishable'}
                  </Badge>
                </div>

                {/* Right Side: Content */}
                <div className="md:w-1/2 p-8 md:p-10 flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-3xl font-black tracking-tighter mb-2">{selectedListing.title}</h3>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Tag size={10} /> {selectedListing.category}
                      </p>
                    </div>
                    <button 
                      onClick={() => setIsListingDetailModalOpen(false)}
                      className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-100 transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Quantity</p>
                      <p className="text-sm font-black text-gray-800">{selectedListing.quantity}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50">
                      <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1">Est. Value</p>
                      <p className="text-sm font-black text-emerald-700">₹{selectedListing.estimated_price || 'TBD'}</p>
                    </div>
                  </div>

                  <div className="space-y-6 flex-1">
                    <div>
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Listing Description</h4>
                      <p className="text-sm text-gray-600 leading-relaxed font-medium">
                        {selectedListing.description || "No additional description provided for this listing."}
                      </p>
                    </div>

                    <div className="pt-6 border-t border-gray-50 space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                          <User size={20} />
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Listed By</p>
                          <p className="text-xs font-bold text-gray-800">{selectedListing.organization_name || 'FoodLens Verified Donor'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Date Posted</p>
                          <p className="text-xs font-bold text-gray-800">
                            {new Date(selectedListing.created_at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-10 flex gap-3">
                    <Button className="flex-1 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest py-6 shadow-xl shadow-black/10">
                      Inquire / Purchase
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsListingDetailModalOpen(false)}
                      className="px-8 rounded-2xl font-black text-[10px] uppercase tracking-widest py-6"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Classification Detail Modal */}
      <AnimatePresence>
        {isClassificationDetailModalOpen && selectedClassification && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsClassificationDetailModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="relative h-64 overflow-hidden bg-gray-900">
                <img 
                  src={selectedClassification.image_url || "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=500&q=80"} 
                  className="w-full h-full object-contain" 
                  alt={selectedClassification.food_type} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <button 
                  onClick={() => setIsClassificationDetailModalOpen(false)}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all border border-white/10"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-6 left-8 right-8">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="success" className="bg-emerald-500 text-white border-none px-3 shadow-lg">
                      {Math.round((selectedClassification.confidence_score || 0.95) * 100)}% Confidence
                    </Badge>
                    <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">AI Vision Scan Verified</span>
                  </div>
                  <h3 className="text-3xl font-black text-white tracking-tighter">{selectedClassification.food_type}</h3>
                </div>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto max-h-[60vh] no-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Logistics Feasibility</p>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '92%' }} />
                      </div>
                      <span className="text-xs font-black text-emerald-600">High</span>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Portion Estimate</p>
                    <p className="text-sm font-black text-gray-800">{selectedClassification.quantity || '45'} servings</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI Analysis Summary</h4>
                  <div className="p-5 bg-emerald-50/30 rounded-2xl border border-emerald-100/50">
                    <p className="text-sm text-gray-700 leading-relaxed font-medium italic">
                      "Batch identified as {selectedClassification.food_type}. Freshness level indicates high redistribution potential. Packaging is intact and suitable for immediate NGO coordination."
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                      <Zap size={20} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Recommended Action</p>
                      <p className="text-xs font-bold text-gray-800">Direct to PET Shredder</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Analysis Date</p>
                      <p className="text-xs font-bold text-gray-800">
                        {new Date(selectedClassification.created_at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50">
                   <Button 
                    onClick={() => setIsClassificationDetailModalOpen(false)}
                    className="w-full bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest py-6"
                   >
                     Close Analysis
                   </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </div>
);
}

// --- Icons Helper ---
export function UsersIcon({ size }: { size: number }) {
  return <User size={size} />;
}
