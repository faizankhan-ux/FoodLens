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
  Search,
  Flag,
  Home,
  Heart,
  PhoneCall
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Timeline } from './ui/modern-timeline';
import FileUpload from './ui/file-upload';
import { Alert, AlertIcon, AlertTitle } from './ui/alert-1';
import { RiNotificationFill } from '@remixicon/react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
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
interface WasteBatch {
  id: string;
  material: string;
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


// --- Main Application ---
export function Dashboard() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'classifier' | 'redistribution' | 'marketplace' | 'heatmap' | 'profile' | 'settings'>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [sustainabilityOverview, setSustainabilityOverview] = useState({
    wasteTypes: ['Organic', 'Plastic', 'Glass'],
    activePartners: ['NGO FoodBank', 'City Recyclers'],
    totalDiverted: '1,240kg',
    ecoScore: 'A+' as 'A+' | 'B' | 'C'
  });
  const [timelineEvents, setTimelineEvents] = useState([
    { 
      date: 'May 01, 2026', 
      title: 'Major Waste Diversion', 
      type: 'Classification', 
      desc: '450kg of mixed recyclables successfully classified and sorted.',
      status: 'completed' as const,
      image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=150&h=150&fit=crop'
    },
    { 
      date: 'May 05, 2026', 
      title: 'Food Redistribution Success', 
      type: 'Impact', 
      desc: '120 meals redistributed to local community kitchens via Binify network.',
      status: 'completed' as const,
      image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&h=150&fit=crop'
    },
    { 
      date: 'May 08, 2026', 
      title: 'New Scrap Marketplace Listing', 
      type: 'Market', 
      desc: 'Listing created for 200kg of high-grade PET plastic. Current auction active.',
      status: 'current' as const,
      image: 'https://images.unsplash.com/photo-1595273670150-db0a3bf44243?w=150&h=150&fit=crop'
    },
  ]);
  const [activityFeed, setActivityFeed] = useState<any[]>([
    { text: 'PET plastic listing matched with dealer.', time: '2m', color: 'text-emerald-500' },
    { text: 'NGO requested bakery food pickup.', time: '8m', color: 'text-blue-500' },
    { text: 'E-waste pickup scheduled in Bangalore.', time: '14m', color: 'text-amber-500' },
  ]);
  const [analyzedRecords, setAnalyzedRecords] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [batches, setBatches] = useState<WasteBatch[]>([
    { id: '1', material: 'Organic Compost', weight: '25kg', pickupTime: '08:00 AM', status: 'collected' },
    { id: '2', material: 'PET Plastic', weight: '15kg', pickupTime: '12:00 PM', status: 'pending' },
    { id: '3', material: 'Mixed Paper', weight: '10kg', pickupTime: '09:00 PM', status: 'pending' },
  ]);
  const [impactRecords, setImpactRecords] = useState<RedistributionRecord[]>([
    { id: '1', date: 'May 08, 2026', partner: 'Local Food Bank', items: 'Bakery Surplus (45 items)', impactScore: 'High', documentation: 'Signed Receipt #4421' },
  ]);
  const [notifications, setNotifications] = useState<{ id: string; message: string }[]>([]);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Hello! I am your Binify Assistant. I can help you understand your waste diversion impact, material analysis, and marketplace opportunities. What would you like to know?' }
  ]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
   const [marketplaceListings, setMarketplaceListings] = useState<any[]>([]);
   const [wasteReports, setWasteReports] = useState<any[]>([]);
   const [foodListings, setFoodListings] = useState<any[]>([]);
   const [isMarketplaceModalOpen, setIsMarketplaceModalOpen] = useState(false);
   const [marketplaceForm, setMarketplaceForm] = useState({
     title: '',
     description: '',
     material_type: 'Plastic Scrap',
     category: 'Recyclables',
     quantity: '',
     price: '',
     image: null as File | null
   });
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [marketplaceTab, setMarketplaceTab] = useState('All');
   const [reportForm, setReportForm] = useState({
     type: 'Plastic Waste',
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


  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchProfile(),
        fetchWasteUploads(),
        fetchFoodListings(),
        fetchMarketplaceListings(),
        fetchWasteReports()
      ]);
      setIsLoading(false);
    };
    initData();

    // Set up Realtime Subscriptions
    const marketplaceSubscription = supabase
      .channel('marketplace_changes')
      .on('postgres_changes', { event: 'INSERT', table: 'marketplace_listings' }, (payload) => {
        fetchMarketplaceListings();
        setActivityFeed(prev => [{
          text: `New ${payload.new.material_type} listing added.`,
          time: 'Now',
          color: 'text-emerald-500'
        }, ...prev.slice(0, 4)]);
      })
      .on('postgres_changes', { event: 'UPDATE', table: 'marketplace_listings' }, (payload) => {
        fetchMarketplaceListings();
        if (payload.new.status === 'Matched') {
           setActivityFeed(prev => [{
             text: `${payload.new.material_type} listing matched with dealer.`,
             time: 'Now',
             color: 'text-blue-500'
           }, ...prev.slice(0, 4)]);
        }
      })
      .subscribe();

    const wasteSubscription = supabase
      .channel('waste_changes')
      .on('postgres_changes', { event: 'INSERT', table: 'waste_reports' }, (payload) => {
        fetchWasteReports();
        setActivityFeed(prev => [{
          text: `${payload.new.severity} alert: ${payload.new.type} reported in ${payload.new.location_name || 'Nearby Area'}.`,
          time: 'Now',
          color: payload.new.severity === 'Critical' ? 'text-rose-600' : 
                 payload.new.severity === 'High' ? 'text-orange-500' : 'text-amber-500'
        }, ...prev.slice(0, 4)]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(marketplaceSubscription);
      supabase.removeChannel(wasteSubscription);
    };
  }, []);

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
          phone: data.phone || 'N/A'
        });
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

  const fetchWasteUploads = async () => {
    const { data, error } = await supabase
      .from('waste_uploads')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setAnalyzedRecords(data.map(r => ({
        id: r.id,
        date: new Date(r.created_at).toLocaleDateString(),
        type: 'Material Analysis',
        findings: `${r.material_type} (${Math.round(r.confidence_score * 100)}% Purity)`,
        status: r.status === 'classified' ? 'Classified' : 'Pending'
      })));

      setBatches(data.filter(r => r.status === 'pending').map(r => ({
        id: r.id,
        material: r.material_type || 'Mixed Waste',
        weight: 'TBD',
        pickupTime: 'Not Scheduled',
        status: 'pending'
      })));
    }
  };

  const fetchFoodListings = async () => {
    const { data, error } = await supabase
      .from('food_listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setFoodListings(data);
      setImpactRecords(data.map(r => ({
        id: r.id,
        date: new Date(r.created_at).toLocaleDateString(),
        partner: r.consumer_id || 'Pending Pickup',
        items: r.food_type || r.title,
        impactScore: r.quantity,
        documentation: r.status
      })));
    }
  };

  const fetchMarketplaceListings = async () => {
    const { data, error } = await supabase
      .from('marketplace_listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setMarketplaceListings(data);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = '';
      if (marketplaceForm.image) {
        const fileExt = marketplaceForm.image.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('marketplace-assets')
          .upload(fileName, marketplaceForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('marketplace-assets').getPublicUrl(fileName).data.publicUrl;
      }

      const { error } = await supabase.from('marketplace_listings').insert([{
        seller_id: user.id,
        title: marketplaceForm.title,
        description: marketplaceForm.description,
        category: marketplaceForm.category,
        material_type: marketplaceForm.material_type,
        quantity: marketplaceForm.quantity,
        estimated_price: parseFloat(marketplaceForm.price) || 0,
        image_url: imageUrl,
        status: 'Available'
      }]);

      if (error) throw error;

      setIsMarketplaceModalOpen(false);
      setMarketplaceForm({
        title: '',
        description: '',
        material_type: 'Plastic Scrap',
        category: 'Recyclables',
        quantity: '',
        price: '',
        image: null
      });
      addNotification("Marketplace listing created successfully!");
    } catch (error: any) {
      console.error("Marketplace Error:", error);
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchWasteReports = async () => {
    const { data, error } = await supabase
      .from('waste_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setWasteReports(data);
    }
  };

  const handleReportWaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReporting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = '';
      if (reportForm.image) {
        const fileExt = reportForm.image.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('report-images')
          .upload(fileName, reportForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('report-images').getPublicUrl(fileName).data.publicUrl;
      }

      // If lat/lng not provided, use randomized nearby coordinates for the "heatmap" effect in Hubli
      const lat = reportForm.latitude || (Math.random() * 0.05 + 15.34); 
      const lng = reportForm.longitude || (Math.random() * 0.05 + 75.10);

      const { error } = await supabase.from('waste_reports').insert([{
        reporter_id: user.id,
        type: reportForm.type,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        image_url: imageUrl,
        severity: reportForm.severity,
        status: 'Reported'
      }]);

      if (error) throw error;

      setReportSuccess(true);
      addNotification("Waste report submitted successfully.");
      setReportForm({
        type: 'Plastic Waste',
        location_name: '',
        severity: 'Medium',
        description: '',
        image: null,
        latitude: null,
        longitude: null
      });
    } catch (error: any) {
      console.error("Reporting Error:", error);
      alert(error.message);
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
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords([latitude, longitude]);
        setIsLocating(false);
        addNotification("Current location detected successfully.");
        
        if (updateForm) {
          setReportForm(prev => ({
            ...prev,
            latitude,
            longitude
          }));
        }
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
      setAiSummary("Based on recent batches, the diversion rate has increased by 15%. PET plastic purity is high (98%), qualifying you for 'Premium' marketplace rates. Suggesting 40kg redistribution to NGO FoodBank.");
      setIsGeneratingSummary(false);
      addNotification("Eco Summary generated.");
    }, 1500);
  };

  const sendReminder = (batchMaterial: string) => {
    addNotification(`Pickup Reminder Sent for ${batchMaterial}!`);
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    
    setTimeout(() => {
      const responses = [
        "Based on your latest material analysis from May 8th, your PET purity is nearly perfect. I've flagged this for the Premium Scrap Marketplace.",
        "Your impact timeline has been updated with the new redistribution results. Would you like a summary of the carbon offset?",
        "I detected a high volume of organic waste. I've updated your logistics route to include a daily compost pickup.",
        "Your Eco Score is currently A+. This is primarily influenced by the 1,240kg waste diverted this month."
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
          <h2 className="text-2xl font-black tracking-tighter">Initializing Binify Dashboard</h2>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">Loading intelligent waste engine...</p>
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
              <Recycle className="text-white" size={20} />
            </button>
            {!isSidebarCollapsed && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-lg font-black tracking-tighter">Binify</h1>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">CIRCULAR ECONOMY</p>
              </motion.div>
            )}
          </div>

          <nav className="flex-1 px-4 py-4 space-y-4 overflow-y-auto no-scrollbar">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'classifier', label: 'Waste Classifier', icon: ScanSearch },
              { id: 'redistribution', label: 'Food Redistribution', icon: Soup },
              { id: 'marketplace', label: 'Circular Marketplace', icon: Recycle },
              { id: 'heatmap', label: 'Waste HeatMap', icon: MapPinned },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(item => (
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
              <Recycle className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase">{activeTab === 'dashboard' ? 'Sustainability Overview' : activeTab.replace('-', ' ')}</h1>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">AI-Powered Circular Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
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
                        { label: 'Waste Diverted', value: sustainabilityOverview.totalDiverted, trend: 'Lifetime', icon: Recycle, color: 'text-emerald-600' },
                        { label: 'CO₂ Saved', value: '450.2kg', trend: 'Verified', icon: Leaf, color: 'text-blue-600' },
                        { label: 'Material Types', value: sustainabilityOverview.wasteTypes.length.toString(), trend: 'Active', icon: Trash2, color: 'text-amber-600' },
                        { label: 'Eco Impact Score', value: sustainabilityOverview.ecoScore, trend: 'Optimal', icon: TrendingDown, color: sustainabilityOverview.ecoScore === 'A+' ? 'text-emerald-600' : 'text-amber-600' },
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
                               <h3 className="text-xl font-black tracking-tight">Eco Summary</h3>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Extracted Sustainability Trends</p>
                            </div>
                            <Badge variant="primary">AI Impact Analysis</Badge>
                          </div>
                          
                          <div className="space-y-6">
                             <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100/50">
                                <div className="flex items-center gap-3 mb-4">
                                   <BrainCircuit className="text-emerald-600" size={18} />
                                   <h5 className="text-xs font-black uppercase tracking-widest text-emerald-900">Latest Insights</h5>
                                </div>
                                <p className="text-sm font-medium text-emerald-900/70 leading-relaxed">
                                   Your sustainability profile indicates a highly efficient diversion rate. Recent material analysis suggests 98% purity in PET plastics, qualifying you for premium marketplace rates. 120 meals were successfully redistributed to local NGOs.
                                </p>
                             </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Waste Streams</p>
                                   <div className="flex flex-wrap gap-2">
                                      {sustainabilityOverview.wasteTypes.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
                                   </div>
                                </div>
                                <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Active Partners</p>
                                   <div className="flex flex-wrap gap-2">
                                      {sustainabilityOverview.activePartners.map(a => <Badge key={a} variant="danger">{a}</Badge>)}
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

                {/* 2. Waste Classifier Tab */}
                {activeTab === 'classifier' && (
                  <div className="max-w-5xl mx-auto space-y-8">
                    <div className="flex items-center justify-between">
                       <h3 className="text-3xl font-black tracking-tighter">Waste Classifier</h3>
                       <Badge variant="primary">AI Material Detection</Badge>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                       <div className="lg:col-span-12">
                          <FileUpload onSuccess={fetchWasteUploads} />
                       </div>

                       <div className="lg:col-span-12 space-y-4">
                          <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Recent Classifications</h4>
                          {analyzedRecords.map(record => (
                             <Card key={record.id} className="p-8 flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                   <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                                      <Box size={24} />
                                   </div>
                                   <div>
                                      <h5 className="font-black text-lg">{record.type}</h5>
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{record.date} • {record.findings}</p>
                                   </div>
                                </div>
                                <Badge variant="success">{record.status}</Badge>
                             </Card>
                          ))}
                       </div>
                    </div>
                  </div>
                )}
                {/* 3. Food Redistribution Tab */}
                {activeTab === 'redistribution' && (
                   <div className="max-w-6xl mx-auto space-y-12">
                     <div className="text-center mb-12">
                        <h3 className="text-5xl font-black tracking-tighter mb-4">Food Redistribution Network</h3>
                        <p className="text-xl text-gray-400 font-medium tracking-tight">Track surplus food pickups, NGO requests, and live redistribution activity.</p>
                     </div>

                     {/* Top Stats Cards */}
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                          { label: 'Meals Rescued', value: '12,480', icon: Soup, color: 'text-emerald-600', trend: '+12% this week' },
                          { label: 'NGOs Connected', value: '48', icon: User, color: 'text-blue-600', trend: 'Active' },
                          { label: 'Active Pickups', value: '26', icon: Truck, color: 'text-amber-600', trend: 'Live' },
                          { label: 'Waste Prevented', value: '3.2 Tons', icon: Leaf, color: 'text-emerald-500', trend: 'Verified' },
                        ].map((stat, i) => (
                          <div key={i}>
                            <Card className="p-6">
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
                     
                     <div className="space-y-6">
                        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Live Activity Feed</h4>
                        {[
                          { 
                            title: 'Restaurant Food Pickup Scheduled', 
                            desc: '42 meal packs from GreenLeaf Restaurant scheduled for NGO pickup.', 
                            status: 'Scheduled', 
                            time: '10 mins ago',
                            variant: 'primary' as const,
                            icon: Clock
                          },
                          { 
                            title: 'NGO Redistribution Completed', 
                            desc: '120 meals successfully delivered to Community Shelter Network.', 
                            status: 'Completed', 
                            time: '2 hours ago',
                            variant: 'success' as const,
                            icon: CheckCircle
                          },
                          { 
                            title: 'Food Spoilage Risk Detected', 
                            desc: 'Rice meal inventory at City Hostel approaching expiry in 45 minutes.', 
                            status: 'Urgent', 
                            time: 'Just now',
                            variant: 'danger' as const,
                            icon: AlertCircle
                          },
                          { 
                            title: 'New Redistribution Request', 
                            desc: 'Local bakery uploaded 30 unsold food packages for redistribution.', 
                            status: 'Incoming', 
                            time: '5 mins ago',
                            variant: 'warning' as const,
                            icon: Plus
                          },
                        ].map((item, i) => (
                          <Card key={i} className="p-8 flex items-center justify-between group">
                            <div className="flex items-center gap-6">
                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                                 item.status === 'Urgent' ? 'bg-rose-50 text-rose-600' : 
                                 item.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' :
                                 item.status === 'Scheduled' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                               }`}>
                                  <item.icon size={24} />
                               </div>
                               <div>
                                  <h5 className="font-black text-lg">{item.title}</h5>
                                  <p className="text-sm text-gray-400 font-medium tracking-tight mb-2">{item.desc}</p>
                                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{item.time}</p>
                               </div>
                            </div>
                            <Badge variant={item.variant}>{item.status}</Badge>
                          </Card>
                        ))}
                     </div>
                   </div>
                )}
                                {/* 4. Circular Marketplace Tab */}
                {activeTab === 'marketplace' && (
                  <div className="max-w-7xl mx-auto space-y-10">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div className="max-w-2xl">
                         <h3 className="text-5xl font-black tracking-tighter mb-4">Circular Marketplace</h3>
                         <p className="text-xl text-gray-400 font-medium tracking-tight">Buy, sell, redistribute, and exchange recyclable and reusable materials through AI-powered matching.</p>
                      </div>
                      <div className="flex gap-3">
                         <Button 
                           onClick={() => setIsMarketplaceModalOpen(true)}
                           className="rounded-2xl bg-black px-6 py-6 font-black uppercase tracking-widest text-[10px]"
                         >
                           Create Listing
                         </Button>
                         <Button variant="outline" className="rounded-2xl border-gray-100 px-6 py-6 font-black uppercase tracking-widest text-[10px]">My Orders</Button>
                      </div>
                    </header>


                    {/* Live Marketplace Activity Panel */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                       <Card className="lg:col-span-2 p-8 bg-black text-white relative overflow-hidden group">
                          <div className="relative z-10">
                             <div className="flex items-center gap-2 mb-8">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Live Exchange Activity</span>
                             </div>
                             <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                <div>
                                   <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Active Listings</p>
                                   <h4 className="text-3xl font-black">{marketplaceListings?.length || 0}</h4>
                                </div>
                                <div>
                                   <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Ongoing Pickups</p>
                                   <h4 className="text-3xl font-black">84</h4>
                                </div>
                                <div>
                                   <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Top Demand</p>
                                   <h4 className="text-xl font-black text-emerald-400">PET Plastic</h4>
                                </div>
                                <div>
                                   <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Daily Volume</p>
                                   <h4 className="text-xl font-black">₹1.2L</h4>
                                </div>
                             </div>
                             
                             <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                   <div className="flex -space-x-3">
                                      {[1,2,3,4].map(i => (
                                         <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-gray-800" />
                                      ))}
                                   </div>
                                   <span className="text-xs font-black text-white/60">12 Buyers Active Now</span>
                                </div>
                                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest">
                                   Scrap Value: +4.2% Today <ChevronRight size={14} />
                                </div>
                             </div>
                          </div>
                       </Card>

                       <Card className="p-8 border-gray-100 flex flex-col justify-between">
                          <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-6">Recent Matching Feed</h4>
                          <div className="space-y-6">
                             {activityFeed.map((feed, i) => (
                                <div key={i} className="flex gap-4 items-start">
                                   <div className={`mt-1.5 h-1.5 w-1.5 rounded-full ${feed.color.replace('text-', 'bg-')}`} />
                                   <div className="flex-1">
                                      <p className="text-sm font-bold leading-tight text-black">{feed.text}</p>
                                      <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{feed.time}{feed.time === 'Now' ? '' : ' ago'}</span>
                                   </div>
                                </div>
                             ))}
                          </div>
                          <Button variant="ghost" className="p-0 h-auto text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black mt-6 w-fit">View All Activity</Button>
                       </Card>
                    </div>

                    {/* Listings Section */}
                    <div className="space-y-8">
                       <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                          <div className="flex gap-8">
                             {['All', 'Recyclables', 'Food', 'Reusable Items', 'E-Waste'].map((tab, i) => (
                                <button 
                                  key={i} 
                                  onClick={() => setMarketplaceTab(tab)}
                                  className={`text-[10px] font-black uppercase tracking-widest pb-4 border-b-2 transition-all ${marketplaceTab === tab ? 'border-black text-black' : 'border-transparent text-gray-300 hover:text-gray-500'}`}
                                >
                                   {tab}
                                </button>
                             ))}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400">
                             <Search size={14} /> Search Listings
                          </div>
                       </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 dynamic-listings">
                           {marketplaceListings?.filter(l => 
                              marketplaceTab === 'All' ? true : 
                              marketplaceTab === 'Food' ? l.category === 'Food Redistribution' :
                              marketplaceTab === 'Reusable Items' ? l.category === 'Reusable Goods' :
                              l.category === marketplaceTab
                            ).length > 0 ? marketplaceListings.filter(l => 
                              marketplaceTab === 'All' ? true : 
                              marketplaceTab === 'Food' ? l.category === 'Food Redistribution' :
                              marketplaceTab === 'Reusable Items' ? l.category === 'Reusable Goods' :
                              l.category === marketplaceTab
                            ).map((listing, i) => (
                             <Card key={listing.id || i} className="overflow-hidden group hover:shadow-2xl transition-all duration-500 border-none bg-gray-50/50">
                               <div className="h-48 overflow-hidden relative">
                                  <img 
                                    src={listing.image_url || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=500&q=80"} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                    alt={listing.title} 
                                  />
                                  <Badge className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-emerald-600 border-none font-black text-[9px] uppercase tracking-widest">
                                    {listing.material_type || 'Recyclable'}
                                  </Badge>
                               </div>
                               <div className="p-8">
                                  <div className="flex justify-between items-start mb-4">
                                     <div>
                                        <h5 className="text-xl font-black tracking-tight mb-1">{listing.title}</h5>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Type: {listing.material_type}</p>
                                     </div>
                                     <div className="text-right">
                                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Est. Value</p>
                                        <p className="font-black text-lg">₹{listing.estimated_price || 'TBD'}</p>
                                     </div>
                                  </div>
                                  <div className="space-y-3 mb-8">
                                     <div className="flex justify-between text-xs font-bold">
                                        <span className="text-gray-400">Quantity</span>
                                        <span className="text-black">{listing.quantity}</span>
                                     </div>
                                     <div className="flex justify-between text-xs font-bold pt-3 border-t border-gray-100">
                                        <span className="text-gray-400">Status</span>
                                        <span className="text-emerald-500 flex items-center gap-1 uppercase text-[9px]">
                                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {listing.status || 'Available'}
                                        </span>
                                     </div>
                                  </div>
                                  <Button className="w-full bg-black text-white hover:bg-gray-900 rounded-xl font-black text-[10px] uppercase tracking-widest py-6">View Details</Button>
                               </div>
                             </Card>
                           )) : (
                             <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-100 rounded-[32px] bg-gray-50/30">
                               <Box size={48} className="mx-auto text-gray-200 mb-4" />
                               <h4 className="text-xl font-black tracking-tighter">No Marketplace Listings Found</h4>
                               <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">Check back later for new material opportunities.</p>
                             </div>
                           )}
                        </div>
                    </div>
                  </div>
                )}

                {/* 5. Waste HeatMap Tab */}
                {activeTab === 'heatmap' && (
                  <div className="max-w-7xl mx-auto space-y-10">
                    <div className="text-center mb-10">
                       <h3 className="text-5xl font-black tracking-tighter mb-4">Waste HeatMap</h3>
                       <p className="text-xl text-gray-400 font-medium tracking-tight">Monitor waste hotspots, illegal dumping zones, and collection efficiency in real time.</p>
                    </div>

                    {/* Top Metrics Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                       {[
                         { label: 'Active Hotspots', value: wasteReports?.filter(r => r.status === 'Reported').length.toString() || '0', icon: AlertCircle, color: 'text-rose-600', trend: 'High Priority' },
                         { label: 'Pending Cleanups', value: wasteReports?.filter(r => r.status === 'Pending').length.toString() || '0', icon: Clock, color: 'text-amber-600', trend: 'In Queue' },
                         { label: 'Waste Reports Today', value: wasteReports?.length.toString() || '0', icon: MessageSquare, color: 'text-blue-600', trend: '+14% vs yesterday' },
                         { label: 'Collection Efficiency', value: '92%', icon: Truck, color: 'text-emerald-600', trend: 'Optimal' },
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
                          {/* Leaflet Map Integration */}
                          <div className="w-full h-full z-0">
                             <MapContainer 
                               center={userCoords || [15.3647, 75.1240]} 
                               zoom={13} 
                               style={{ height: '100%', width: '100%' }} 
                               scrollWheelZoom={false} 
                               className="z-0" 
                             >
                               <RecenterMap coords={userCoords} />
                               <TileLayer
                                 attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                               />
                               {wasteReports?.map((report, i) => (
                                 <Marker 
                                   key={report.id || i} 
                                   position={[parseFloat(report.latitude || '15.3647'), parseFloat(report.longitude || '75.1240')]}
                                   icon={getMarkerIcon(report.severity)}
                                 >
                                   <Popup className="custom-popup">
                                     <div className="p-2 min-w-[200px]">
                                       <div className="flex items-center gap-2 mb-2">
                                         <div className={`w-2 h-2 rounded-full ${
                                           report.severity === 'Critical' ? 'bg-rose-500' : 
                                           report.severity === 'High' ? 'bg-orange-500' : 
                                           report.severity === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                                         }`} />
                                         <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{report.severity} Priority</span>
                                       </div>
                                       <h5 className="font-black text-sm mb-1">{report.type}</h5>
                                       <p className="text-xs text-gray-500 leading-snug mb-3">{report.description || 'No description provided.'}</p>
                                       <div className="pt-2 border-t border-gray-50 flex flex-col gap-1">
                                         <div className="flex items-center justify-between">
                                           <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">{report.status || 'Reported'}</span>
                                           <span className="text-[9px] font-bold text-gray-300">{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                         </div>
                                         <span className="text-[9px] font-bold text-gray-300 truncate italic">{report.location_name}</span>
                                       </div>
                                     </div>
                                   </Popup>
                                 </Marker>
                               ))}

                               {userCoords && (
                                 <Marker position={userCoords} icon={userLocationIcon}>
                                   <Popup>
                                     <div className="p-1">
                                       <p className="text-[10px] font-black uppercase tracking-widest">Your Location</p>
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
                             <div className="flex gap-2">
                                <Button onClick={() => detectUserLocation(false)} variant="outline" className={`bg-white/90 backdrop-blur-sm rounded-xl h-10 w-10 p-0 shadow-lg border-none hover:bg-white ${isLocating ? 'animate-pulse' : ''}`}><MapPin size={16} className={isLocating ? 'text-blue-500' : ''} /></Button>
                                <Button variant="outline" className="bg-white/90 backdrop-blur-sm rounded-xl h-10 w-10 p-0 shadow-lg border-none hover:bg-white"><Layout size={16} /></Button>
                             </div>
                          </div>

                          {/* Floating Report Button */}
                          <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute bottom-8 right-8 z-[500]"
                          >
                             <button
                               onClick={() => setIsReportModalOpen(true)}
                               className="bg-black text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 hover:bg-gray-800 transition-all active:scale-95 group border border-white/10"
                             >
                                <Flag size={18} className="text-emerald-400 group-hover:rotate-12 transition-transform" />
                                <span className="text-[11px] font-black uppercase tracking-widest">Report Waste</span>
                             </button>
                          </motion.div>
                        </Card>


                       {/* Side Feed Section */}
                       <Card className="p-8 border-gray-100 flex flex-col">
                          <div className="flex items-center justify-between mb-8">
                             <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Real-time Waste Feed</h4>
                             <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                          </div>
                          
                          <div className="space-y-8 flex-1 overflow-y-auto max-h-[400px] no-scrollbar">
                             {wasteReports?.length > 0 ? wasteReports.map((report, i) => (
                                <div key={report.id || i} className="relative pl-6 border-l-2 border-gray-50 last:border-transparent pb-8 last:pb-0">
                                   <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ring-4 ring-white ${
                                     report.report_type === 'hazard' ? 'bg-rose-500' :
                                     report.status === 'Resolved' ? 'bg-emerald-500' :
                                     report.report_type === 'urgent' ? 'bg-amber-500' : 'bg-blue-500'
                                   }`} />
                                   <div className="flex justify-between items-start mb-1">
                                      <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">
                                        {new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                      <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                        report.report_type === 'hazard' ? 'bg-rose-50 text-rose-600' :
                                        report.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' :
                                        report.report_type === 'urgent' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                                      }`}>{report.status || 'Reported'}</span>
                                   </div>
                                   <p className="text-sm font-bold text-gray-800 leading-tight">{report.description || report.location_name}</p>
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
                {/* 6. Organization Profile Tab */}
                {activeTab === 'profile' && (
                  <div className="max-w-4xl mx-auto space-y-8">
                    <Card className="p-8">
                      <div className="flex items-center gap-6 mb-8">
                        <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                          <User size={40} />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black">{userProfile?.name}</h3>
                          <p className="text-sm font-bold text-gray-400">{userProfile?.category} • {userProfile?.organization}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Organization ID</p>
                          <p className="text-sm font-bold">{userProfile?.id}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Contact Phone</p>
                          <p className="text-sm font-bold">{userProfile?.phone}</p>
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-8">
                      <h4 className="text-lg font-black mb-4">Sustainability Documents</h4>
                      <div className="space-y-3">
                        {['Impact_Report_Q1.pdf', 'Waste_Audit_2026.pdf'].map(file => (
                          <div key={file} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl cursor-pointer hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3 text-gray-600">
                              <FileText size={18} />
                              <span className="text-sm font-bold">{file}</span>
                            </div>
                            <Badge variant="neutral">Download</Badge>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                )}

                {/* 7. Settings Tab */}
                {activeTab === 'settings' && (
                  <div className="max-w-4xl mx-auto space-y-10">
                    <div className="text-center mb-10">
                       <h3 className="text-4xl font-black tracking-tighter mb-4">Platform Settings</h3>
                       <p className="text-gray-400 font-medium tracking-tight">Manage AI systems, redistribution preferences, marketplace operations, and sustainability monitoring settings.</p>
                    </div>

                    <div className="space-y-6">
                      {/* AI Waste Classification */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <BrainCircuit size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">AI Waste Classification</h4>
                        </div>
                        <div className="space-y-4">
                          {[
                            { label: 'Automatic Waste Detection', desc: 'Enable AI-powered waste categorization for uploaded materials.', enabled: true },
                            { label: 'Smart Material Routing', desc: 'Automatically route recyclable, reusable, and food waste to relevant networks.', enabled: true },
                          ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl group hover:border-emerald-100 transition-colors">
                              <div className="max-w-[70%]">
                                <h5 className="font-bold text-sm text-gray-900 mb-1">{item.label}</h5>
                                <p className="text-xs text-gray-400 font-medium leading-relaxed">{item.desc}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Active</span>
                                 <div className="w-12 h-6 bg-emerald-600 rounded-full p-1 flex justify-end shadow-inner">
                                    <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                 </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>

                      {/* Food Redistribution Settings */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <Soup size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">Food Redistribution Settings</h4>
                        </div>
                        <div className="space-y-4">
                          {[
                            { label: 'Real-Time NGO Alerts', desc: 'Notify nearby NGOs when surplus food is uploaded.', enabled: true },
                            { label: 'Food Spoilage Monitoring', desc: 'Track food freshness and prioritize urgent redistribution requests.', enabled: true },
                          ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl group hover:border-emerald-100 transition-colors">
                              <div className="max-w-[70%]">
                                <h5 className="font-bold text-sm text-gray-900 mb-1">{item.label}</h5>
                                <p className="text-xs text-gray-400 font-medium leading-relaxed">{item.desc}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Active</span>
                                 <div className="w-12 h-6 bg-emerald-600 rounded-full p-1 flex justify-end shadow-inner">
                                    <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                 </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>

                      {/* Marketplace Operations */}
                      <Card className="p-8 border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                           <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                              <Recycle size={20} />
                           </div>
                           <h4 className="text-lg font-black tracking-tight">Marketplace Operations</h4>
                        </div>
                        <div className="space-y-4">
                          {[
                            { label: 'Auto Dealer Matching', desc: 'Match recyclable listings with verified scrap dealers automatically.', enabled: true },
                            { label: 'Community Reuse Listings', desc: 'Allow reusable item exchanges within local communities.', enabled: true },
                          ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl group hover:border-emerald-100 transition-colors">
                              <div className="max-w-[70%]">
                                <h5 className="font-bold text-sm text-gray-900 mb-1">{item.label}</h5>
                                <p className="text-xs text-gray-400 font-medium leading-relaxed">{item.desc}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Active</span>
                                 <div className="w-12 h-6 bg-emerald-600 rounded-full p-1 flex justify-end shadow-inner">
                                    <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                 </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Report Waste Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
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
                    <h3 className="text-2xl font-black tracking-tight">Report Nearby Waste</h3>
                    <p className="text-xs font-medium text-gray-400 tracking-tight mt-1">Help improve local sustainability and waste collection efficiency.</p>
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
                    <h4 className="text-xl font-black">Waste report submitted successfully.</h4>
                    <p className="text-sm font-medium text-gray-400">Municipal monitoring team notified. Thank you for making Hubli cleaner.</p>
                    <div className="pt-6">
                       <Button onClick={() => { setIsReportModalOpen(false); setReportSuccess(false); }} className="w-full h-14 rounded-2xl bg-black font-black uppercase tracking-widest text-[10px]">Close Modal</Button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleReportWaste} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Waste Type</Label>
                        <Select 
                          value={reportForm.type}
                          onValueChange={(v) => setReportForm({...reportForm, type: v})}
                        >
                          <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                            {['Plastic Waste', 'Food Waste', 'E-Waste', 'Construction Waste', 'Mixed Garbage', 'Hazardous Waste'].map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Location Name</Label>
                        <div className="relative">
                          <Input 
                            required
                            value={reportForm.location_name}
                            onChange={(e) => setReportForm({...reportForm, location_name: e.target.value})}
                            className="rounded-xl border-gray-100 bg-gray-50/50 h-12 pl-4 pr-24 focus:ring-black" 
                            placeholder="e.g. Ward 12, Main Market" 
                          />
                          <button 
                            type="button"
                            onClick={() => detectUserLocation(true)}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest transition-colors ${isLocating ? 'text-blue-500 animate-pulse' : 'text-emerald-600 hover:text-emerald-700'}`}
                          >
                            {isLocating ? 'Locating...' : (reportForm.latitude ? 'GPS Fixed' : 'Use GPS')}
                          </button>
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
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Add report photo</p>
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
                        placeholder="Describe the issue in detail..." 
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

      {/* Create Marketplace Listing Modal */}
      <AnimatePresence>
        {isMarketplaceModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMarketplaceModalOpen(false)}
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
                    <h3 className="text-3xl font-black tracking-tight">Create Listing</h3>
                    <p className="text-xs font-medium text-gray-400 tracking-tight mt-1">List your recyclable materials for dealers and recyclers.</p>
                  </div>
                  <button 
                    onClick={() => setIsMarketplaceModalOpen(false)}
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
                        value={marketplaceForm.title}
                        onChange={(e) => setMarketplaceForm({...marketplaceForm, title: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 50kg PET Bottles" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Material Category</Label>
                      <Select 
                        value={marketplaceForm.category}
                        onValueChange={(v) => setMarketplaceForm({...marketplaceForm, category: v})}
                      >
                        <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-100 rounded-xl shadow-2xl">
                          {['Recyclables', 'Food Redistribution', 'E-Waste', 'Reusable Goods', 'Plastic Scrap', 'Metal Waste'].map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Material Type</Label>
                      <Input 
                        required
                        value={marketplaceForm.material_type}
                        onChange={(e) => setMarketplaceForm({...marketplaceForm, material_type: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. HDPE, Mixed Paper" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Quantity (kg/units)</Label>
                      <Input 
                        required
                        value={marketplaceForm.quantity}
                        onChange={(e) => setMarketplaceForm({...marketplaceForm, quantity: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 20kg" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Est. Price (₹)</Label>
                      <Input 
                        required
                        type="number"
                        value={marketplaceForm.price}
                        onChange={(e) => setMarketplaceForm({...marketplaceForm, price: e.target.value})}
                        className="rounded-xl border-gray-100 bg-gray-50/50 h-12 focus:ring-black" 
                        placeholder="e.g. 1200" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Description</Label>
                    <Textarea 
                      required
                      value={marketplaceForm.description}
                      onChange={(e) => setMarketplaceForm({...marketplaceForm, description: e.target.value})}
                      className="rounded-xl border-gray-100 bg-gray-50/50 min-h-[100px] p-4 text-sm focus:ring-black" 
                      placeholder="Describe the quality and condition..." 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Listing Image</Label>
                    <div className="relative border-2 border-dashed border-gray-100 rounded-2xl p-8 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer group">
                      <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => setMarketplaceForm({...marketplaceForm, image: e.target.files?.[0] || null})}
                      />
                      {marketplaceForm.image ? (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                            <Check size={20} />
                          </div>
                          <span className="text-xs font-bold text-gray-600">{marketplaceForm.image.name}</span>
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
                      onClick={() => setIsMarketplaceModalOpen(false)} 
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
    </div>
  </div>
);
}

// --- Icons Helper ---
export function UsersIcon({ size }: { size: number }) {
  return <User size={size} />;
}
