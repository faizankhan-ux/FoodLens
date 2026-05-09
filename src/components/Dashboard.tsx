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
import FileUpload from './ui/file-upload';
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
export function Dashboard() {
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
          address: data.address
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

      let imageUrl = null;
      if (reportForm.image) {
        const fileExt = reportForm.image.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('request-images')
          .upload(fileName, reportForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('request-images').getPublicUrl(fileName).data.publicUrl;
      }

      // If lat/lng not provided, use randomized nearby coordinates for the "heatmap" effect in Hubli
      const lat = reportForm.latitude || (Math.random() * 0.05 + 15.34); 
      const lng = reportForm.longitude || (Math.random() * 0.05 + 75.10);

      const { error } = await supabase.from('redistribution_requests').insert([{
        requester_id: user.id,
        title: reportForm.type,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        image_url: imageUrl,
        severity: reportForm.severity,
        status: 'Active'
      }]);

      if (error) throw error;

      setReportSuccess(true);
      addNotification("Redistribution request submitted successfully.");
      setReportForm({
        type: 'Cooked Meals',
        location_name: '',
        description: '',
        severity: 'Medium',
        image: null,
        latitude: null,
        longitude: null
      });
      fetchRedistributionRequests();
    } catch (error: any) {
      console.error("Report Error:", error);
      addNotification("Failed to submit report.");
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center space-y-8">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
        <div className="text-center px-6">
          <h2 className="text-2xl font-black tracking-tighter">Initializing FoodLens Dashboard</h2>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">Loading intelligent logistics engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-black/5 flex">
      {/* Toast Notifications */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-2 w-full max-w-[400px]">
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
                             <FileUpload onSuccess={fetchFoodListings} />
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
              className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Urgent Food Report</h3>
                    <p className="text-xs font-medium text-gray-400 tracking-tight mt-1">Report spoilage, logistical bottlenecks, or urgent NGO resource needs.</p>
                  </div>
                  <button 
                    onClick={() => setIsReportModalOpen(false)}
                    className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {reportSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-12 text-center space-y-4"
                  >
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle size={32} />
                    </div>
                    <h4 className="text-xl font-black">Request submitted successfully.</h4>
                    <p className="text-sm font-medium text-gray-400">Nearby partners and logistics coordinators have been notified via FoodLens AI.</p>
                    <div className="pt-6">
                       <Button onClick={() => { setIsReportModalOpen(false); setReportSuccess(false); }} className="w-full h-14 rounded-2xl bg-black font-black uppercase tracking-widest text-[10px]">Close Modal</Button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleRequestRedistribution} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Request Category</Label>
                        <Select 
                          value={reportForm.type}
                          onValueChange={(v) => setReportForm({...reportForm, type: v})}
                        >
                          <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                            {['Cooked Meals', 'Bakery Surplus', 'Fresh Produce', 'Logistics Issue', 'NGO Urgent Request', 'Surplus Alert'].map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Location Name</Label>
                        <div className="relative group">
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
                          <button 
                            type="button"
                            disabled={isLocating}
                            onClick={() => detectUserLocation(true)}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest transition-colors ${isLocating ? 'text-blue-500 animate-pulse' : 'text-emerald-600 hover:text-emerald-700'} ${isLocating ? 'cursor-not-allowed opacity-50' : ''}`}
                          >
                            {isLocating ? 'Locating...' : (reportForm.latitude ? 'GPS Fixed' : 'Use GPS')}
                          </button>
                          
                          <AnimatePresence>
                            {searchResults.length > 0 && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute top-full left-0 right-0 z-[1000] mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden max-h-48 overflow-y-auto no-scrollbar"
                              >
                                {searchResults.map((result, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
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
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Severity Level</Label>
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
                              ) : 'border-gray-100 bg-gray-50/50 text-gray-400'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Minimal Upload Section */}
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Upload Evidence</Label>
                      <div className="relative border-2 border-dashed border-gray-100 rounded-2xl p-6 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer group">
                        <input 
                          type="file" 
                          accept="image/*"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) => setReportForm({...reportForm, image: e.target.files?.[0] || null})}
                        />
                        {reportForm.image ? (
                           <div className="flex items-center gap-2">
                             <Check size={16} className="text-emerald-500" />
                             <span className="text-[10px] font-black uppercase text-gray-600">{reportForm.image.name}</span>
                           </div>
                        ) : (
                          <>
                            <Plus size={20} className="text-gray-300 group-hover:text-black mb-2" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Add report/evidence photo</p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Issue Description</Label>
                      <Textarea 
                        required
                        value={reportForm.description}
                        onChange={(e) => setReportForm({...reportForm, description: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 min-h-[100px] p-4 text-sm focus:ring-black" 
                        placeholder="Describe the food status or logistics issue in detail..." 
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button variant="outline" type="button" onClick={() => setIsReportModalOpen(false)} className="flex-1 py-6 h-auto font-black uppercase tracking-widest text-[10px] rounded-2xl">Cancel</Button>
                      <Button 
                        disabled={isReporting}
                        type="submit"
                        className="flex-1 py-6 h-auto bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px]"
                      >
                        {isReporting ? 'Submitting...' : 'Submit Report'}
                      </Button>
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
                      type="button"
                      variant="outline" 
                      onClick={() => setIsListingModalOpen(false)} 
                      className="flex-1 py-6 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-6 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest disabled:opacity-50"
                    >
                      {isSubmitting ? 'Creating...' : 'Publish Listing'}
                    </Button>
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
