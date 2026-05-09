import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, Clock, Activity, Truck, MapPin, ChevronRight, AlertCircle, 
  ScanSearch, Soup, MapPinned, BrainCircuit, Layout, Zap, Users, Search
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Input } from './ui/input';
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from './ui/popover';

const estimateTravelTime = (distance: number) => Math.round((distance / 20) * 60);
const suggestLogisticsCost = (distance: number) => Math.round(distance * 8);
const calculateRescuePriority = (req: any, distance: number) => {
  let score = 50;
  score -= distance * 2;
  if (req.estimated_meals > 50) score += 20;
  score = Math.max(10, Math.min(100, score));
  return score > 60 ? 'High' : score > 30 ? 'Medium' : 'Low';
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

export const AcceptorDashboard = (props: any) => {
  const { 
    isAnyModalOpen, setSearchQuery, 
    userProfile,
    searchQuery, searchResults, clickedCoords,
    redistributionStats, ecoInsights, timelineEvents,
    redistributionRequests, foodListings, userCoords, isLocating, userSettings,
    Card, Badge, Button, getDistance, getMarkerIcon, SettingsToggle,
    updateSetting, handleViewReportDetails, handleViewListingDetails,
    handleSearchLocation, selectSearchLocation,
    detectUserLocation, handleMapClick, handleAcceptRescue, handleRejectRescue
  } = props;

  const urgentRequests = redistributionRequests?.filter((r: any) => r.status !== 'Accepted' && r.status !== 'Resolved' && r.status !== 'Rejected') || [];
  const activeMissions = redistributionRequests?.filter((r: any) => r.status === 'Accepted') || [];
  
  // Fake top urgent insight
  const topUrgent = urgentRequests[0];
  const topDistance = topUrgent && userCoords ? getDistance(userCoords[0], userCoords[1], parseFloat(topUrgent.latitude), parseFloat(topUrgent.longitude)) : 0;
  
  const aiInsightMessage = topUrgent 
    ? `Urgent redistribution opportunity detected ${topDistance.toFixed(1)} km away. Estimated coordination effort is low with pickup recommended within ${estimateTravelTime(topDistance)} minutes.`
    : "No urgent redistributions detected nearby. Operational capacity is at optimal efficiency.";

  return (
    <main className="max-w-screen-2xl mx-auto space-y-6">
      
      {/* AI Coordination Banner */}
      <div className="w-full bg-emerald-950 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4 text-emerald-50">
          <div className="p-3 bg-emerald-900 rounded-xl">
            <BrainCircuit size={24} className="text-emerald-400" />
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-[10px] text-emerald-400 mb-0.5">AI Coordination Intelligence</h4>
            <p className="text-sm font-medium">{aiInsightMessage}</p>
          </div>
        </div>
        <Badge className="bg-emerald-500/20 text-emerald-400 border-none px-4 py-1">System Optimal</Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Operations & Map */}
        <div className="xl:col-span-8 space-y-6 flex flex-col">
          
          {/* Top Operational Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Active Missions', value: activeMissions.length.toString(), icon: Truck, color: 'text-blue-600' },
              { label: 'Urgent Ops', value: urgentRequests.filter((r: any) => r.severity === 'Critical').length.toString(), icon: AlertCircle, color: 'text-rose-600' },
              { label: 'Meals Secured', value: redistributionStats?.mealsRedistributed || '0', icon: Soup, color: 'text-emerald-600' },
              { label: 'Feasibility Score', value: '98%', icon: Zap, color: 'text-amber-500' },
            ].map((metric, i) => (
              <Card key={i} className="p-4 border-none shadow-sm bg-white flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-gray-50 ${metric.color}`}>
                  <metric.icon size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{metric.label}</p>
                  <h4 className="text-xl font-black tracking-tight">{metric.value}</h4>
                </div>
              </Card>
            ))}
          </div>

          {/* Realtime Rescue Opportunities */}
          <Card className="p-6 border-gray-100 flex-none">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-black tracking-tight">Realtime Rescue Opportunities</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Immediate action required</p>
              </div>
              <Badge variant="warning" className="animate-pulse">Live Feed</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {urgentRequests.slice(0, 4).map((req: any, idx: number) => {
                const reqLat = parseFloat(req.latitude);
                const reqLng = parseFloat(req.longitude);
                const distance = (userCoords && !isNaN(reqLat) && !isNaN(reqLng)) ? getDistance(userCoords[0], userCoords[1], reqLat, reqLng) : 0;
                const aiPriority = calculateRescuePriority(req, distance);
                
                return (
                  <div key={idx} className="p-5 bg-gray-50/50 rounded-2xl border border-gray-100 hover:border-black transition-all group flex flex-col gap-4 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1 h-full ${aiPriority === 'High' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="font-black text-base">{req.title || 'Redistribution Task'}</h5>
                        <p className="text-[10px] font-bold text-gray-500 line-clamp-1">{req.location_name}</p>
                      </div>
                      <Badge variant={aiPriority === 'High' ? 'danger' : 'warning'}>{aiPriority}</Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-100/50">
                      <div>
                        <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Dist.</span>
                        <span className="text-xs font-bold text-gray-700">{distance.toFixed(1)} km</span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Travel</span>
                        <span className="text-xs font-bold text-gray-700">{estimateTravelTime(distance)} m</span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Cost</span>
                        <span className="text-xs font-bold text-emerald-600">₹{suggestLogisticsCost(distance)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={() => handleAcceptRescue(req.id)} className="flex-1 text-[10px] h-8 bg-black hover:bg-emerald-600 text-white rounded-xl">Accept Rescue</Button>
                      <Button onClick={() => handleViewReportDetails(req)} variant="outline" className="text-[10px] h-8 px-3 rounded-xl border-gray-200 hover:border-black">Logistics</Button>
                    </div>
                  </div>
                );
              })}
              {urgentRequests.length === 0 && (
                <div className="col-span-full py-10 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                  <ScanSearch className="mx-auto text-gray-300 mb-2" size={24} />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No active rescue opportunities detected</p>
                </div>
              )}
            </div>
          </Card>

          {/* Live Rescue Map */}
          <Card className="h-[400px] border-gray-100 relative overflow-hidden group p-0 flex-1 min-h-[400px]">
            <AnimatePresence>
              {!isAnyModalOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex gap-2 w-full max-w-sm px-4"
                >
                  <div className="relative flex-1 group">
                    <Popover open={searchResults.length > 0}>
                      <PopoverAnchor asChild>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={14} />
                          <Input 
                            placeholder="Search rescue locations..."
                            value={searchQuery}
                            onChange={(e) => {
                              setSearchQuery(e.target.value);
                              handleSearchLocation(e.target.value);
                            }}
                            className="w-full pl-10 pr-4 h-11 rounded-xl bg-white/95 backdrop-blur-md border-none shadow-xl font-bold text-[11px] focus:ring-black"
                          />
                        </div>
                      </PopoverAnchor>
                      <PopoverContent 
                        onOpenAutoFocus={(e) => e.preventDefault()}
                        className="w-[var(--radix-popover-trigger-width)] p-0 bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-100 overflow-hidden"
                      >
                        <div className="max-h-60 overflow-y-auto no-scrollbar">
                          {searchResults.map((result: any, idx: number) => (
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
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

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
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {redistributionRequests?.map((report: any, i: number) => {
                  const lat = parseFloat(report.latitude);
                  const lng = parseFloat(report.longitude);
                  if (isNaN(lat) || isNaN(lng)) return null;
                  const distance = userCoords ? getDistance(userCoords[0], userCoords[1], lat, lng) : 0;
                  
                  return (
                    <Marker key={report.id || i} position={[lat, lng]} icon={getMarkerIcon(report.severity)}>
                      <Popup className="custom-popup">
                        <div className="p-3 min-w-[240px]">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <Badge variant={report.severity === 'Critical' ? 'danger' : 'warning'}>{report.severity}</Badge>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{distance.toFixed(1)}km</span>
                          </div>
                          <h4 className="font-black text-sm mb-1">{report.title || 'Redistribution'}</h4>
                          <p className="text-xs text-gray-500 line-clamp-2 mb-3">{report.description}</p>
                          
                          <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Travel</span>
                              <span className="text-xs font-bold">{estimateTravelTime(distance)} mins</span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Cost Est.</span>
                              <span className="text-xs font-bold">₹{suggestLogisticsCost(distance)}</span>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            {report.status !== 'Accepted' && (
                              <>
                                <Button onClick={(e) => { e.stopPropagation(); handleAcceptRescue(report.id); }} className="flex-1 text-[10px] h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl">Accept</Button>
                                <Button onClick={(e) => { e.stopPropagation(); handleRejectRescue(report.id); }} variant="outline" className="flex-1 text-[10px] h-8 rounded-xl border-gray-200 hover:border-rose-200 hover:text-rose-600">Reject</Button>
                              </>
                            )}
                            {report.status === 'Accepted' && (
                              <Button className="w-full text-[10px] h-8 bg-gray-100 text-gray-400 rounded-xl" disabled>Mission Accepted</Button>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

                {userCoords && (
                  <Marker position={userCoords} icon={userLocationIcon}>
                    <Popup><div className="p-1"><p className="text-[10px] font-black uppercase tracking-widest">HQ Location</p></div></Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>

            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end z-[500] pointer-events-none">
              <div className="flex gap-2 pointer-events-auto">
                <Badge variant="primary" className="bg-black text-white hover:bg-black shadow-xl">Live Map</Badge>
              </div>
              <div className="flex flex-col gap-2 pointer-events-auto">
                <Button 
                  onClick={() => detectUserLocation(false)} 
                  variant="outline" 
                  className={`bg-white/95 backdrop-blur-sm rounded-xl h-10 w-10 p-0 shadow-xl border-none hover:bg-white transition-all ${isLocating ? 'animate-pulse' : ''}`}
                >
                  <MapPinned size={18} className={isLocating ? 'text-emerald-500' : 'text-gray-600'} />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: Active Missions & Feed */}
        <div className="xl:col-span-4 space-y-6 flex flex-col">
          
          {/* Active Rescue Missions */}
          <Card className="p-6 border-gray-100 flex flex-col min-h-[350px]">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Active Rescue Missions</h4>
              <Badge variant="primary">{activeMissions.length} Ongoing</Badge>
            </div>
            
            <div className="space-y-4 flex-1 overflow-y-auto pr-2 no-scrollbar">
              {activeMissions.length > 0 ? activeMissions.map((mission: any, idx: number) => (
                <div key={idx} className="p-4 bg-gray-50/50 rounded-2xl border border-blue-100/50 relative overflow-hidden group hover:border-blue-300 transition-colors cursor-pointer" onClick={() => handleViewReportDetails(mission)}>
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-black text-sm pr-4 line-clamp-1">{mission.title}</h5>
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
                      <Truck size={14} />
                    </div>
                  </div>
                  <p className="text-[10px] font-bold text-gray-500 line-clamp-1 mb-3">{mission.location_name}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md uppercase tracking-widest">En Route</span>
                    <span className="text-[10px] font-bold text-gray-400">ETA: 45m</span>
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-300">
                  <Layout size={32} className="mb-2" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No active missions</p>
                </div>
              )}
            </div>
          </Card>

          {/* Realtime Operational Activity Feed */}
          <Card className="p-6 border-gray-100 flex-1 flex flex-col min-h-[300px]">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Operational Feed</h4>
              <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            
            <div className="space-y-6 overflow-y-auto pr-2 no-scrollbar flex-1">
              {timelineEvents?.length > 0 ? timelineEvents.map((event: any, i: number) => (
                <div key={i} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ${event.type === 'Classification' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                    {i !== timelineEvents.length - 1 && <div className="w-[1px] flex-1 bg-gray-100 my-1" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{event.date}</p>
                    <h5 className="text-xs font-black tracking-tight text-gray-800">{event.title}</h5>
                    <p className="text-[10px] text-gray-500 font-medium leading-relaxed mt-1">{event.desc}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center text-gray-300 py-10">
                  <Activity size={24} className="mx-auto mb-2 opacity-50" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No recent operations</p>
                </div>
              )}
            </div>
          </Card>

          {/* NGO Operational Controls */}
          <Card className="p-6 border-gray-100 bg-gray-900 text-white shadow-2xl">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Operations Control</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                <div>
                  <h5 className="text-xs font-black">Status</h5>
                  <p className="text-[9px] text-gray-400 font-medium mt-0.5">Ready for dispatch</p>
                </div>
                <button className="px-3 py-1.5 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest rounded-lg">Available</button>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                <div>
                  <h5 className="text-xs font-black">Rescue Radius</h5>
                  <p className="text-[9px] text-gray-400 font-medium mt-0.5">{userSettings?.rescue_radius_km || 10} km operational zone</p>
                </div>
                <button className="px-3 py-1.5 bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-white/20 transition-colors">Adjust</button>
              </div>
            </div>
          </Card>

        </div>
      </div>
    </main>
  );
};
