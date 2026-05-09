
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  MapPin, 
  Bell, 
  Zap, 
  BrainCircuit, 
  Shield, 
  LogOut, 
  Camera, 
  Target, 
  Navigation, 
  Smartphone, 
  Clock, 
  Users, 
  CheckCircle2, 
  X, 
  Save, 
  Loader2,
  Building2,
  Phone,
  Mail,
  Info,
  ChevronRight,
  ShieldCheck,
  Power,
  Trash2,
  RefreshCw,
  Layout,
  MapPinned,
  Check,
  MessageSquare,
  Activity,
  History,
  Lock,
  Globe,
  Radio,
  Soup,
  List
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './ui/select';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// --- Custom Components ---
const GlassCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white/40 backdrop-blur-xl border border-white/20 rounded-[32px] overflow-hidden shadow-xl shadow-black/5 ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ icon: Icon, title, subtitle }: { icon: any, title: string, subtitle: string }) => (
  <div className="flex items-center gap-4 mb-8">
    <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center shadow-lg shadow-black/10">
      <Icon className="text-white w-6 h-6" />
    </div>
    <div>
      <h2 className="text-2xl font-black tracking-tight uppercase italic leading-none">{title}</h2>
      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">{subtitle}</p>
    </div>
  </div>
);

const Badge = ({ children, variant, className }: { children: React.ReactNode, variant?: string, className?: string }) => (
  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${className}`}>
    {children}
  </span>
);

const OperationalToggle = ({ 
  label, 
  description, 
  icon: Icon, 
  enabled, 
  onToggle,
  disabled = false
}: { 
  label: string, 
  description: string, 
  icon: any, 
  enabled: boolean, 
  onToggle: () => void,
  disabled?: boolean
}) => (
  <div className={`flex items-center justify-between p-6 rounded-3xl border transition-all ${
    enabled ? 'bg-white border-black/5 shadow-lg shadow-black/5' : 'bg-gray-50/50 border-gray-100 opacity-60'
  }`}>
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${enabled ? 'bg-black text-white' : 'bg-gray-200 text-gray-400'}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-xs font-black uppercase tracking-tight">{label}</p>
        <p className="text-[10px] text-gray-400 font-medium max-w-[240px] leading-tight mt-0.5">{description}</p>
      </div>
    </div>
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${enabled ? 'bg-emerald-500' : 'bg-gray-200'}`}
    >
      <motion.div
        animate={{ x: enabled ? 26 : 2 }}
        className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
      />
    </button>
  </div>
);

// Map Helper
function RecenterMap({ coords }: { coords: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, 15);
  }, [coords, map]);
  return null;
}

function LocationPicker({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface SettingsViewProps {
  userProfile: any;
  userSettings: any;
  updateSetting: (key: string, value: any) => Promise<void>;
  updateProfile: (updates: any) => Promise<void>;
  handleLogout: () => void;
  detectUserLocation: (silent: boolean) => Promise<void>;
  addNotification: (msg: string) => void;
  operationalStats: {
    mealsRedistributed: number | string;
    activeListings: number;
    missionsCompleted: number;
    activeOperations: number;
  };
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userProfile,
  userSettings,
  updateSetting,
  updateProfile,
  handleLogout,
  detectUserLocation,
  addNotification,
  operationalStats
}) => {
  const [activeSection, setActiveSection] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({ ...userProfile });
  const [mapCoords, setMapCoords] = useState<[number, number]>([
    userProfile.latitude || 15.3647,
    userProfile.longitude || 75.1240
  ]);

  useEffect(() => {
    setProfileForm({ ...userProfile });
    if (userProfile.latitude && userProfile.longitude) {
      setMapCoords([userProfile.latitude, userProfile.longitude]);
    }
  }, [userProfile]);

  const handleProfileUpdate = async () => {
    setIsSaving(true);
    await updateProfile({
      ...profileForm,
      latitude: mapCoords[0],
      longitude: mapCoords[1]
    });
    setIsSaving(false);
  };

  const isDonor = userProfile?.category === 'restaurant' || userProfile?.category === 'donor';

  const sections = [
    { id: 'profile', label: 'Identity & Organization', icon: Building2 },
    { id: 'location', label: 'Operational Hub', icon: MapPin },
    { id: 'availability', label: 'Rescue Availability', icon: Clock },
    { id: 'notifications', label: 'Live Alerts', icon: Bell },
    { id: 'ai', label: 'AI Coordination', icon: BrainCircuit },
    { id: 'security', label: 'Security & Privacy', icon: Shield },
  ];

  return (
    <div className="space-y-8 pb-20">
      {/* Top Header: Operational Metrics & Reputation */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Meals Redistributed', value: operationalStats.mealsRedistributed, icon: Soup, color: 'text-emerald-600' },
          { label: 'Active Operations', value: operationalStats.activeOperations, icon: Activity, color: 'text-blue-600' },
          { label: 'Missions Completed', value: operationalStats.missionsCompleted, icon: CheckCircle2, color: 'text-purple-600' },
          { label: 'Operational Score', value: userProfile.verification_status === 'Verified' ? 'A+' : 'A', icon: Target, color: 'text-amber-600' }
        ].map((stat, i) => (
          <GlassCard key={i} className="p-6">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`${stat.color} w-5 h-5`} />
              <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center">
                <ChevronRight className="text-black/20 w-4 h-4" />
              </div>
            </div>
            <p className="text-[28px] font-black tracking-tighter leading-none">{stat.value}</p>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
          </GlassCard>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:w-80 shrink-0">
          <GlassCard className="p-4 sticky top-8">
            <div className="p-6 border-b border-black/5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative group">
                  <div className="w-16 h-16 rounded-[22px] bg-black flex items-center justify-center text-white text-xl font-black shadow-xl shadow-black/20 group-hover:scale-105 transition-transform">
                    {userProfile.organization?.charAt(0) || userProfile.name?.charAt(0)}
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                    <Camera size={12} className="text-white" />
                  </button>
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-tight leading-none truncate w-32">{userProfile.organization}</h3>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">{userProfile.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-black/5 rounded-full w-fit">
                <div className={`w-1.5 h-1.5 rounded-full ${userProfile.verification_status === 'Verified' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">{userProfile.verification_status || 'Unverified'}</span>
              </div>
            </div>

            <nav className="space-y-1">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${
                    activeSection === section.id 
                      ? 'bg-black text-white shadow-xl shadow-black/10 scale-[1.02]' 
                      : 'hover:bg-black/5 text-gray-500 hover:text-black'
                  }`}
                >
                  <section.icon size={18} className={activeSection === section.id ? 'text-white' : 'text-gray-400 group-hover:text-black'} />
                  <span className="text-[11px] font-black uppercase tracking-widest">{section.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-8 pt-4 border-t border-black/5">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-rose-500 hover:bg-rose-50 transition-all group"
              >
                <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
                <span className="text-[11px] font-black uppercase tracking-widest">Terminate Session</span>
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Section Content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeSection === 'profile' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={Building2} 
                    title="Operational Identity" 
                    subtitle="Primary organization and contact details"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Organization Name</Label>
                        <Input 
                          value={profileForm.organization} 
                          onChange={(e) => setProfileForm({...profileForm, organization: e.target.value})}
                          className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Primary Administrator</Label>
                        <Input 
                          value={profileForm.name} 
                          onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                          className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Registration / Tax ID</Label>
                        <Input 
                          value={profileForm.registration_id} 
                          onChange={(e) => setProfileForm({...profileForm, registration_id: e.target.value})}
                          placeholder="Operational license ID"
                          className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black font-medium"
                        />
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Emergency Phone</Label>
                        <div className="relative">
                          <Phone size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                          <Input 
                            value={profileForm.phone} 
                            onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                            className="rounded-2xl border-black/5 bg-black/5 h-12 pl-10 focus:ring-black font-medium"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Alternate Contact (Redundancy)</Label>
                        <Input 
                          value={profileForm.alternate_contact} 
                          onChange={(e) => setProfileForm({...profileForm, alternate_contact: e.target.value})}
                          placeholder="Backup coordination number"
                          className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Organization Type</Label>
                        <Select 
                          value={profileForm.category} 
                          onValueChange={(v) => setProfileForm({...profileForm, category: v})}
                        >
                          <SelectTrigger className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black font-medium">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white/80 backdrop-blur-xl border-black/5 rounded-2xl">
                            <SelectItem value="restaurant">Restaurant / Kitchen</SelectItem>
                            <SelectItem value="bakery">Bakery / Cafe</SelectItem>
                            <SelectItem value="hotel">Hotel / Catering</SelectItem>
                            <SelectItem value="acceptor">NGO / Rescue Center</SelectItem>
                            <SelectItem value="foodbank">Food Bank / Charity</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <div className="mt-12 flex justify-end">
                    <Button 
                      onClick={handleProfileUpdate}
                      disabled={isSaving}
                      className="bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] px-10 py-6 shadow-xl shadow-black/20 hover:scale-[1.02] transition-all"
                    >
                      {isSaving ? <Loader2 className="animate-spin mr-2" size={14} /> : <Save className="mr-2" size={14} />}
                      Synchronize Identity
                    </Button>
                  </div>
                </GlassCard>
              )}

              {activeSection === 'location' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={MapPin} 
                    title="Operational Hub" 
                    subtitle="Logistics coordinates and pickup address"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Physical Address</Label>
                        <Textarea 
                          value={profileForm.address} 
                          onChange={(e) => setProfileForm({...profileForm, address: e.target.value})}
                          placeholder="Full address for logistics routing"
                          className="rounded-2xl border-black/5 bg-black/5 min-h-[100px] p-4 focus:ring-black font-medium text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">City</Label>
                          <Input 
                            value={profileForm.city} 
                            onChange={(e) => setProfileForm({...profileForm, city: e.target.value})}
                            className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Postal Code</Label>
                          <Input 
                            value={profileForm.postal_code} 
                            onChange={(e) => setProfileForm({...profileForm, postal_code: e.target.value})}
                            className="rounded-2xl border-black/5 bg-black/5 h-12 focus:ring-black"
                          />
                        </div>
                      </div>
                      <Button 
                        onClick={() => detectUserLocation(false)}
                        className="w-full bg-emerald-50 text-emerald-600 rounded-2xl font-black text-[10px] uppercase tracking-widest h-12 hover:bg-emerald-100 border border-emerald-100"
                      >
                        <Target className="mr-2" size={14} />
                        Auto-Detect GPS Coordinates
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center justify-between">
                        Geospatial Verification
                        <span className="text-emerald-600">Verified Precision</span>
                      </Label>
                      <div className="h-[280px] rounded-[32px] overflow-hidden border-4 border-white shadow-inner relative group">
                        <MapContainer 
                          center={mapCoords} 
                          zoom={15} 
                          style={{ height: '100%', width: '100%' }}
                          zoomControl={false}
                        >
                          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                          <Marker position={mapCoords} icon={L.divIcon({
                            className: 'custom-div-icon',
                            html: `<div style="background-color: black; width: 12px; height: 12px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
                            iconSize: [12, 12],
                            iconAnchor: [6, 6]
                          })} />
                          <RecenterMap coords={mapCoords} />
                          <LocationPicker onLocationSelect={(lat, lng) => setMapCoords([lat, lng])} />
                        </MapContainer>
                        <div className="absolute bottom-4 left-4 right-4 p-3 bg-black/80 backdrop-blur-md rounded-2xl border border-white/10 text-white flex items-center justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-[9px] font-bold tracking-widest uppercase">Click map to set precise hub</p>
                          <MapPinned size={14} className="text-emerald-400" />
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400 text-center font-medium">Lat: {mapCoords[0].toFixed(6)} | Lng: {mapCoords[1].toFixed(6)}</p>
                    </div>
                  </div>
                  <div className="mt-12 flex justify-end">
                    <Button 
                      onClick={handleProfileUpdate}
                      disabled={isSaving}
                      className="bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] px-10 py-6 shadow-xl shadow-black/20 hover:scale-[1.02] transition-all"
                    >
                      {isSaving ? <Loader2 className="animate-spin mr-2" size={14} /> : <Save className="mr-2" size={14} />}
                      Update Coordinates
                    </Button>
                  </div>
                </GlassCard>
              )}

              {activeSection === 'availability' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={Clock} 
                    title="Rescue Availability" 
                    subtitle="Control when coordination is active"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <OperationalToggle 
                      icon={Radio}
                      label="Realtime Availability"
                      description="Broadcast live status to nearby coordination centers."
                      enabled={userSettings.realtime_updates}
                      onToggle={() => updateSetting('realtime_updates', !userSettings.realtime_updates)}
                    />
                    <OperationalToggle 
                      icon={Target}
                      label="Radius Restricted"
                      description="Only accept coordination requests within a specific range."
                      enabled={userSettings.radius_restricted}
                      onToggle={() => updateSetting('radius_restricted', !userSettings.radius_restricted)}
                    />
                    <OperationalToggle 
                      icon={Zap}
                      label={isDonor ? "Accept NGO Requests" : "Accept Emergency Rescues"}
                      description={isDonor ? "Allow vetted NGOs to request surplus food directly." : "Prioritize urgent, short-deadline rescue missions."}
                      enabled={isDonor ? userSettings.accept_ngo_requests : userSettings.accept_emergency_rescues}
                      onToggle={() => updateSetting(isDonor ? 'accept_ngo_requests' : 'accept_emergency_rescues', ! (isDonor ? userSettings.accept_ngo_requests : userSettings.accept_emergency_rescues))}
                    />
                    <OperationalToggle 
                      icon={History}
                      label="Logistics Tracking"
                      description="Enable detailed telemetry for redistribution missions."
                      enabled={userSettings.logistics_tracking}
                      onToggle={() => updateSetting('logistics_tracking', !userSettings.logistics_tracking)}
                    />
                  </div>

                  <div className="mt-12 p-6 bg-amber-50 rounded-[32px] border border-amber-100 flex items-start gap-4">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shrink-0">
                      <Info className="text-white" size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black tracking-tight text-amber-900 mb-1 uppercase tracking-widest">Active Coordination Advisory</h4>
                      <p className="text-xs font-medium text-amber-700 leading-relaxed max-w-xl">
                        When "Realtime Availability" is active, your organization will appear as an operational hub on the live map. Ensure your "Operational Hub" coordinates are accurate to avoid logistics discrepancies.
                      </p>
                    </div>
                  </div>
                </GlassCard>
              )}

              {activeSection === 'notifications' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={Bell} 
                    title="Live Alerts" 
                    subtitle="Configure operational notification channels"
                  />
                  <div className="space-y-4">
                    {[
                      { key: 'redistribution_alerts', label: 'Urgent Redistribution Alerts', desc: 'Notify immediately when a critical surplus requires rescue.', icon: Zap },
                      { key: 'listing_notifications', label: 'Listing Activity', desc: 'Updates on food listing status changes and approvals.', icon: List },
                      { key: 'impact_reports', label: 'Impact Insights', desc: 'Periodic summaries of your redistribution performance.', icon: Activity },
                      { key: 'geo_fencing', label: 'Proximity Alerts', desc: 'Notifications based on nearby operational activity.', icon: Navigation }
                    ].map(pref => (
                      <OperationalToggle 
                        key={pref.key}
                        icon={pref.icon}
                        label={pref.label}
                        description={pref.desc}
                        enabled={userSettings[pref.key]}
                        onToggle={() => updateSetting(pref.key, !userSettings[pref.key])}
                      />
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeSection === 'ai' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={BrainCircuit} 
                    title="AI Coordination" 
                    subtitle="Intelligent automation for logistics management"
                  />
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <OperationalToggle 
                        icon={Smartphone}
                        label="Auto-Analysis"
                        description="AI automatically evaluates surplus freshness and logistics feasibility."
                        enabled={userSettings.ai_auto_analysis}
                        onToggle={() => updateSetting('ai_auto_analysis', !userSettings.ai_auto_analysis)}
                      />
                      <OperationalToggle 
                        icon={Smartphone}
                        label="Route Optimization"
                        description="AI calculates the most efficient pickup routes for missions."
                        enabled={userSettings.route_optimization}
                        onToggle={() => updateSetting('route_optimization', !userSettings.route_optimization)}
                        disabled={true} // Coming soon
                      />
                    </div>
                    <div className="p-8 bg-black rounded-[32px] shadow-2xl relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-8 opacity-10">
                         <BrainCircuit size={120} className="text-white" />
                       </div>
                       <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                          <Badge variant="success" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 px-3 py-1 font-black uppercase tracking-widest text-[9px]">Beta Enterprise</Badge>
                          <h4 className="text-xs font-black text-white/40 uppercase tracking-[0.3em]">Neural Logistics Engine</h4>
                        </div>
                        <h3 className="text-2xl font-black text-white tracking-tight mb-4 italic uppercase italic leading-none">AI Dispatch Coordination</h3>
                        <p className="text-xs text-white/60 leading-relaxed font-medium mb-8 max-w-lg">
                          Enable full neural dispatching to allow FoodLens AI to automatically coordinate with the nearest NGOs based on surplus type, shelf-life, and transit time. 
                        </p>
                        <Button className="bg-white text-black hover:bg-white/90 rounded-2xl font-black text-[10px] uppercase tracking-widest px-8 py-5">
                          Configure Neural Dispatch
                        </Button>
                       </div>
                    </div>
                  </div>
                </GlassCard>
              )}

              {activeSection === 'security' && (
                <GlassCard className="p-8">
                  <SectionHeader 
                    icon={Shield} 
                    title="Security & Privacy" 
                    subtitle="Protect organization data and access controls"
                  />
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <OperationalToggle 
                        icon={Globe}
                        label="Heatmap Visibility"
                        description="Allow your hub to be visible on public redistribution heatmaps."
                        enabled={userSettings.heatmap_visibility}
                        onToggle={() => updateSetting('heatmap_visibility', !userSettings.heatmap_visibility)}
                      />
                      <OperationalToggle 
                        icon={Users}
                        label="Public Contributions"
                        description="Display impact metrics on your public organization profile."
                        enabled={userSettings.public_contributions}
                        onToggle={() => updateSetting('public_contributions', !userSettings.public_contributions)}
                      />
                    </div>
                    
                    <div className="pt-8 border-t border-black/5 flex flex-col gap-4">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Access Management</h4>
                      <div className="flex flex-col md:flex-row gap-4">
                        <Button className="flex-1 bg-white border border-black/5 rounded-2xl py-6 font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-all">
                          <Lock className="mr-2" size={14} />
                          Rotate API Keys
                        </Button>
                        <Button className="flex-1 bg-white border border-black/5 rounded-2xl py-6 font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-all">
                          <ShieldCheck className="mr-2" size={14} />
                          Audit Access Logs
                        </Button>
                        <Button className="flex-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl py-6 font-black text-[10px] uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">
                          <Trash2 className="mr-2" size={14} />
                          Deactivate Account
                        </Button>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};



