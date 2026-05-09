const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');
let changes = 0;

function patch(desc, oldStr, newStr) {
  if (content.includes(oldStr)) {
    content = content.replace(oldStr, newStr);
    console.log('✅', desc);
    changes++;
  } else {
    console.log('⚠️  NOT FOUND:', desc);
  }
}

// ═══════════════════════════════════════════════════════════
// 1. ADD NEW STATE VARIABLES: editingListing
// ═══════════════════════════════════════════════════════════
patch(
  'Add editingListing state',
  `  const [isListingModalOpen, setIsListingModalOpen] = useState(false);`,
  `  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<any | null>(null);`
);

// ═══════════════════════════════════════════════════════════
// 2. ADD isAnyModalOpen update for editingListing
// ═══════════════════════════════════════════════════════════
patch(
  'Update isAnyModalOpen to include editingListing',
  `  const isAnyModalOpen = isReportModalOpen || isDetailModalOpen || isListingDetailModalOpen || isListingModalOpen;`,
  `  const isAnyModalOpen = isReportModalOpen || isDetailModalOpen || isListingDetailModalOpen || isListingModalOpen || !!editingListing;`
);

// ═══════════════════════════════════════════════════════════
// 3. UPGRADE matchNGOsForListing — add is_available filter + rescue_radius
// ═══════════════════════════════════════════════════════════
patch(
  'Upgrade matchNGOsForListing with availability filter',
  `  const matchNGOsForListing = async (listing: any) => {
    try {
      const { data: ngos, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'acceptor')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) throw error;

      const listingLat = parseFloat(listing.latitude);
      const listingLon = parseFloat(listing.longitude);

      const matches = ngos.map(ngo => {
        const distance = calculateDistance(listingLat, listingLon, ngo.latitude, ngo.longitude);
        return { ...ngo, distance };
      })
      .filter(ngo => ngo.distance <= 10) // 10km radius
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3); // Top 3 NGOs

      return matches;
    } catch (err) {
      console.error("Matching Error:", err);
      return [];
    }
  };`,
  `  const matchNGOsForListing = async (listing: any) => {
    try {
      const { data: ngos, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'acceptor')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) throw error;

      const listingLat = parseFloat(listing.latitude);
      const listingLon = parseFloat(listing.longitude);

      const matches = ngos
        .filter(ngo => ngo.is_available !== false) // respect availability flag
        .map(ngo => {
          const distance = calculateDistance(listingLat, listingLon, ngo.latitude, ngo.longitude);
          const rescueRadius = ngo.rescue_radius_km || 10; // default 10km
          return { ...ngo, distance, rescueRadius };
        })
        .filter(ngo => ngo.distance <= ngo.rescueRadius)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3); // Top 3 NGOs

      return matches;
    } catch (err) {
      console.error("Matching Error:", err);
      return [];
    }
  };`
);

// ═══════════════════════════════════════════════════════════
// 4. ADD handleMarkListingCompleted function (after handleRejectMission)
// ═══════════════════════════════════════════════════════════
patch(
  'Add handleMarkListingCompleted and handleEditListing functions',
  `  const handleViewListingDetails = (listing: any) => {
    setSelectedListing(listing);
    setIsListingDetailModalOpen(true);
  };`,
  `  const handleMarkListingCompleted = async (listingId: string, foodType: string) => {
    try {
      const { error } = await supabase
        .from('food_listings')
        .update({ status: 'Completed' })
        .eq('id', listingId);

      if (error) throw error;

      // Update related redistribution_requests
      await supabase
        .from('redistribution_requests')
        .update({ status: 'Completed', escalation_status: 'Resolved' })
        .eq('listing_id', listingId);

      addNotification('Food rescue mission closed — redistribution completed!');
      setActivityFeed(prev => [{
        text: 'Redistribution completed successfully: ' + foodType + ' rescued.',
        time: 'Now',
        color: 'text-blue-500'
      }, ...prev.slice(0, 4)]);
      fetchFoodListings();
      fetchRedistributionRequests();
      refreshDashboardStats();
    } catch (err: any) {
      console.error('Mark Completed Error:', err);
      addNotification(err.message || 'Failed to mark as completed.');
    }
  };

  const handleEditListing = (listing: any) => {
    setEditingListing(listing);
    setListingForm({
      title: listing.title || '',
      description: listing.description || '',
      food_type: listing.food_type || 'Cooked Meals',
      category: listing.category || 'Bakery',
      quantity: listing.quantity || '',
      servings: String(listing.estimated_servings || ''),
      expiry_at: listing.expiry_at ? new Date(listing.expiry_at).toISOString().slice(0, 16) : '',
      pickup_window: listing.pickup_window || '',
      special_instructions: listing.special_instructions || '',
      latitude: listing.latitude || null,
      longitude: listing.longitude || null,
      image: null
    });
    setIsListingModalOpen(true);
  };

  const handleViewListingDetails = (listing: any) => {
    setSelectedListing(listing);
    setIsListingDetailModalOpen(true);
  };`
);

// ═══════════════════════════════════════════════════════════
// 5. UPGRADE handleCreateListing to support EDIT mode
// ═══════════════════════════════════════════════════════════
patch(
  'Upgrade handleCreateListing to handle edit mode',
  `  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = '';
      if (listingForm.image) {
        const fileExt = listingForm.image.name.split('.').pop();
        const fileName = \`\${Math.random().toString(36).substring(2)}.\${fileExt}\`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('food-assets')
          .upload(fileName, listingForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('food-assets').getPublicUrl(fileName).data.publicUrl;
      }

      const { data: newListing, error } = await supabase.from('food_listings').insert([{
        seller_id: user.id,
        title: listingForm.title,
        description: listingForm.description,
        category: listingForm.category,
        food_type: listingForm.food_type,
        quantity: listingForm.quantity,
        estimated_servings: parseInt(listingForm.servings) || 0,
        image_url: imageUrl,
        status: 'Available',
        expiry_at: listingForm.expiry_at || new Date(Date.now() + 86400000).toISOString(), // Default 24h
        pickup_window: listingForm.pickup_window,
        special_instructions: listingForm.special_instructions,
        latitude: listingForm.latitude || userCoords?.[0],
        longitude: listingForm.longitude || userCoords?.[1]
      }]).select().single()

      if (error) throw error;

      if (newListing) {
        coordinateRescueMissions(newListing);
      }

      setIsListingModalOpen(false);
      setListingForm({
        title: '',
        description: '',
        food_type: 'Cooked Meals',
        category: 'Bakery',
        quantity: '',
        servings: '',
        expiry_at: '',
        pickup_window: '',
        special_instructions: '',
        latitude: null,
        longitude: null,
        image: null
      });
      fetchFoodListings();
      addNotification("Food listing created successfully!");
    } catch (error: any) {
      console.error("Listing Error:", error);
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };`,
  `  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = editingListing?.image_url || '';
      if (listingForm.image) {
        const fileExt = listingForm.image.name.split('.').pop();
        const fileName = \`\${Math.random().toString(36).substring(2)}.\${fileExt}\`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('food-assets')
          .upload(fileName, listingForm.image);

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('food-assets').getPublicUrl(fileName).data.publicUrl;
      }

      const listingPayload = {
        title: listingForm.title,
        description: listingForm.description,
        category: listingForm.category,
        food_type: listingForm.food_type,
        quantity: listingForm.quantity,
        estimated_servings: parseInt(listingForm.servings) || 0,
        image_url: imageUrl,
        expiry_at: listingForm.expiry_at || new Date(Date.now() + 86400000).toISOString(),
        pickup_window: listingForm.pickup_window,
        special_instructions: listingForm.special_instructions,
        latitude: listingForm.latitude || userCoords?.[0],
        longitude: listingForm.longitude || userCoords?.[1]
      };

      if (editingListing) {
        // UPDATE mode
        const { error } = await supabase
          .from('food_listings')
          .update(listingPayload)
          .eq('id', editingListing.id);
        if (error) throw error;
        addNotification('Listing updated successfully!');
        setActivityFeed(prev => [{
          text: 'Listing updated: ' + listingForm.title + ' — NGO coordination refreshed.',
          time: 'Now',
          color: 'text-blue-500'
        }, ...prev.slice(0, 4)]);
      } else {
        // CREATE mode
        const { data: newListing, error } = await supabase
          .from('food_listings')
          .insert([{ ...listingPayload, seller_id: user.id, status: 'Available' }])
          .select().single();
        if (error) throw error;
        if (newListing) coordinateRescueMissions(newListing);
        addNotification('Food listing created successfully!');
      }

      setIsListingModalOpen(false);
      setEditingListing(null);
      setListingForm({
        title: '',
        description: '',
        food_type: 'Cooked Meals',
        category: 'Bakery',
        quantity: '',
        servings: '',
        expiry_at: '',
        pickup_window: '',
        special_instructions: '',
        latitude: null,
        longitude: null,
        image: null
      });
      fetchFoodListings();
      refreshDashboardStats();
    } catch (error: any) {
      console.error('Listing Error:', error);
      addNotification(error.message || 'Failed to save listing.');
    } finally {
      setIsSubmitting(false);
    }
  };`
);

// ═══════════════════════════════════════════════════════════
// 6. ADD AI ESCALATION MESSAGE GENERATION to handleRequestRedistribution
// ═══════════════════════════════════════════════════════════
patch(
  'Add AI message generation in escalation submission',
  `      setActivityFeed((prev) => [{
        text: 'URGENT ESCALATION: ' + operationalTitle + ' — NGOs alerted.',
        time: 'Now', color: 'text-rose-500'
      }, ...prev.slice(0, 4)]);`,
  `      // Generate AI coordination message for escalation
      let escalationAIMessage = '';
      try {
        const aiPrompt = 'You are the FoodLens AI Logistics Coordinator. Generate a concise operational escalation alert (under 50 words) for NGOs. Escalation: ' + reportForm.category + '. Location: ' + reportForm.location_name + '. Estimated meals: ' + (reportForm.estimated_meals || 'unknown') + '. Support needed: ' + reportForm.support_type + '. Priority: ' + reportForm.severity + '. Deadline: ' + (reportForm.expiry_deadline || 'urgent'). + ' Be urgent and action-oriented.';
        const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer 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',
            'HTTP-Referer': 'https://foodlens.app',
            'X-Title': 'FoodLens AI',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'google/gemini-2.0-flash-lite-preview-02-05:free',
            messages: [{ role: 'user', content: aiPrompt }]
          })
        });
        const aiData = await aiRes.json();
        escalationAIMessage = aiData.choices?.[0]?.message?.content || '';
        if (escalationAIMessage) {
          await supabase.from('redistribution_requests')
            .update({ message: escalationAIMessage })
            .eq('title', operationalTitle)
            .order('created_at', { ascending: false })
            .limit(1);
        }
      } catch (aiErr) {
        console.warn('Escalation AI message failed (non-critical):', aiErr);
      }

      setActivityFeed((prev) => [{
        text: 'URGENT ESCALATION: ' + operationalTitle + ' — NGOs alerted.' + (escalationAIMessage ? ' AI coordination broadcast active.' : ''),
        time: 'Now', color: 'text-rose-500'
      }, ...prev.slice(0, 4)]);`
);

// ═══════════════════════════════════════════════════════════
// 7. ADD getExpiryInfo helper function + ExpiryBadge component
//    Inject just before the main Dashboard() export
// ═══════════════════════════════════════════════════════════
patch(
  'Add getExpiryInfo helper before Dashboard export',
  `// --- Main Application ---
export function Dashboard() {`,
  `// --- Expiry Urgency Helper ---
function getExpiryInfo(expiryAt: string | null | undefined): {
  label: string; color: string; bg: string; pulse: boolean; hoursLeft: number;
} {
  if (!expiryAt) return { label: 'No Expiry Set', color: 'text-gray-400', bg: 'bg-gray-50', pulse: false, hoursLeft: 999 };
  const ms = new Date(expiryAt).getTime() - Date.now();
  const hours = ms / 3600000;
  if (ms <= 0) return { label: 'Expired', color: 'text-gray-400', bg: 'bg-gray-50 opacity-60', pulse: false, hoursLeft: 0 };
  if (hours < 2) return { label: 'Urgent Rescue Needed', color: 'text-rose-600', bg: 'bg-rose-50', pulse: true, hoursLeft: hours };
  if (hours < 6) return { label: 'Expiring Soon', color: 'text-orange-600', bg: 'bg-orange-50', pulse: true, hoursLeft: hours };
  return { label: 'Available', color: 'text-emerald-600', bg: 'bg-emerald-50', pulse: false, hoursLeft: hours };
}

function ExpiryBadge({ expiryAt }: { expiryAt: string | null | undefined }) {
  const info = getExpiryInfo(expiryAt);
  const h = Math.floor(info.hoursLeft);
  const m = Math.floor((info.hoursLeft - h) * 60);
  const timeStr = info.hoursLeft === 0
    ? 'Expired'
    : info.hoursLeft < 1
    ? m + 'm left'
    : h + 'h ' + m + 'm left';
  return (
    <span className={'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ' + info.bg + ' ' + info.color + (info.pulse ? ' border-current/30' : ' border-current/20')}>
      <span className={'w-1.5 h-1.5 rounded-full bg-current ' + (info.pulse ? 'animate-pulse' : '')} />
      {info.label} · {timeStr}
    </span>
  );
}

// --- Main Application ---
export function Dashboard() {`
);

// ═══════════════════════════════════════════════════════════
// 8. INJECT ExpiryBadge + Edit + Complete buttons into listing cards
// ═══════════════════════════════════════════════════════════
patch(
  'Add ExpiryBadge and action buttons to listing cards',
  `                                        <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                           <div className="flex items-center gap-2">
                                              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                 <Activity size={14} />
                                              </div>
                                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Monitoring</span>
                                           </div>
                                           <Button 
                                             onClick={() => userProfile?.category === 'acceptor' ? setSelectedListing(listing) : handleViewListingDetails(listing.id)}
                                             className="rounded-xl bg-black px-6 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:bg-emerald-600 hover:shadow-emerald-500/20 transition-all"
                                           >
                                             {userProfile?.category === 'acceptor' ? 'Accept Rescue' : 'View Logistics'} <ChevronRight size={12} />
                                           </Button>
                                        </div>`,
  `                                        {/* Expiry indicator */}
                                        <div className="mb-4">
                                          <ExpiryBadge expiryAt={listing.expiry_at} />
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 gap-2 flex-wrap">
                                           {userProfile?.category === 'donor' && listing.status !== 'Completed' ? (
                                             <div className="flex gap-2 w-full">
                                               <Button
                                                 onClick={() => handleEditListing(listing)}
                                                 className="flex-1 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 h-11 text-[9px] font-black uppercase tracking-widest transition-all border border-gray-200"
                                               >
                                                 Edit
                                               </Button>
                                               <Button
                                                 onClick={() => handleMarkListingCompleted(listing.id, listing.food_type)}
                                                 className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all"
                                               >
                                                 <CheckCircle size={12} className="mr-1" /> Mark Completed
                                               </Button>
                                             </div>
                                           ) : userProfile?.category === 'donor' && listing.status === 'Completed' ? (
                                             <div className="flex items-center gap-2 w-full">
                                               <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                                 <CheckCircle size={14} />
                                               </div>
                                               <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Redistribution Complete</span>
                                             </div>
                                           ) : (
                                             <>
                                               <div className="flex items-center gap-2">
                                                 <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                   <Activity size={14} />
                                                 </div>
                                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Monitoring</span>
                                               </div>
                                               <Button
                                                 onClick={() => userProfile?.category === 'acceptor' ? setSelectedListing(listing) : handleViewListingDetails(listing.id)}
                                                 className="rounded-xl bg-black px-6 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:bg-emerald-600 hover:shadow-emerald-500/20 transition-all"
                                               >
                                                 {userProfile?.category === 'acceptor' ? 'Accept Rescue' : 'View Logistics'} <ChevronRight size={12} />
                                               </Button>
                                             </>
                                           )}
                                        </div>`
);

// ═══════════════════════════════════════════════════════════
// 9. UPDATE listing modal header to show "Edit" vs "Create"
// ═══════════════════════════════════════════════════════════
patch(
  'Update listing modal title to show Edit vs Create',
  `                                   <h3 className="text-4xl font-black tracking-tighter leading-none">New Food Listing</h3>`,
  `                                   <h3 className="text-4xl font-black tracking-tighter leading-none">{editingListing ? 'Edit Listing' : 'New Food Listing'}</h3>`
);

patch(
  'Update listing modal submit button label',
  `                                              {isSubmitting ? 'Processing...' : 'Publish Surplus Batch'}`,
  `                                              {isSubmitting ? 'Processing...' : editingListing ? 'Update Listing' : 'Publish Surplus Batch'}`
);

// ═══════════════════════════════════════════════════════════
// 10. RESET editingListing when closing listing modal
// ═══════════════════════════════════════════════════════════
patch(
  'Reset editingListing on modal close',
  `onClick={() => setIsListingModalOpen(false)}`,
  `onClick={() => { setIsListingModalOpen(false); setEditingListing(null); }}`
);

// ═══════════════════════════════════════════════════════════
// 11. ADD urgency coloring to the card based on expiry
// ═══════════════════════════════════════════════════════════
// Upgrade the isUrgent calculation to use the helper
patch(
  'Upgrade isUrgent to use full expiry info',
  `                                const expiryDate = new Date(listing.expiry_at);
                                const isUrgent = (expiryDate.getTime() - Date.now()) < 3600000 * 4; // Less than 4 hours`,
  `                                const expiryDate = new Date(listing.expiry_at);
                                const expiryInfo = getExpiryInfo(listing.expiry_at);
                                const isUrgent = expiryInfo.hoursLeft < 4; // Less than 4 hours`
);

// Replace the static urgent badge with the dynamic one
patch(
  'Upgrade urgent badge to use dynamic expiry info',
  `                                         {isUrgent && (
                                           <Badge variant="danger" className="bg-rose-600 text-white border-none shadow-lg animate-pulse">
                                              Urgent Pickup
                                           </Badge>
                                         )}`,
  `                                         {expiryInfo.hoursLeft < 2 && (
                                           <Badge variant="danger" className="bg-rose-600 text-white border-none shadow-lg animate-pulse">
                                              🚨 Urgent Rescue
                                           </Badge>
                                         )}
                                         {expiryInfo.hoursLeft >= 2 && expiryInfo.hoursLeft < 6 && (
                                           <Badge variant="warning" className="bg-orange-500 text-white border-none shadow-lg animate-pulse">
                                              ⚠ Expiring Soon
                                           </Badge>
                                         )}`
);

// ═══════════════════════════════════════════════════════════
// 12. ADD expiry warning icons to the card image overlay
// ═══════════════════════════════════════════════════════════
patch(
  'Upgrade status dot in card overlay to reflect expiry',
  `                                       <div className="absolute bottom-4 right-4">
                                         <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10 shadow-xl">
                                            <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                            <span className="text-[10px] font-black text-white uppercase tracking-widest">{listing.status}</span>
                                         </div>
                                       </div>`,
  `                                       <div className="absolute bottom-4 right-4">
                                         <div className={'bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10 shadow-xl'}>
                                            <div className={'w-2 h-2 rounded-full ' + (expiryInfo.hoursLeft < 2 ? 'bg-rose-400 animate-pulse' : expiryInfo.hoursLeft < 6 ? 'bg-orange-400 animate-pulse' : 'bg-emerald-400')} />
                                            <span className="text-[10px] font-black text-white uppercase tracking-widest">{listing.status}</span>
                                         </div>
                                       </div>`
);

// Save
fs.writeFileSync(filePath, content, 'utf-8');
console.log('\n✅ ALL PATCHES DONE. Total changes:', changes);
