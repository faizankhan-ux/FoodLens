const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');
let changes = 0;

function spliceAt(pos, removeLen, insertText) {
  content = content.substring(0, pos) + insertText + content.substring(pos + removeLen);
  changes++;
}

function findExact(str) {
  const p = content.indexOf(str);
  return p;
}

// ──────────────────────────────────────────────────────
// 1. Add getExpiryInfo + ExpiryBadge before "// --- Main Application ---"
// ──────────────────────────────────────────────────────
const anchor1 = '\n\r\n\r\n// --- Main Application ---';
const pos1 = content.indexOf(anchor1);
if (pos1 > -1) {
  const insert = `

// --- Expiry Urgency Helper ---
function getExpiryInfo(expiryAt) {
  if (!expiryAt) return { label: 'No Expiry Set', color: 'text-gray-400', bg: 'bg-gray-50', pulse: false, hoursLeft: 999 };
  const ms = new Date(expiryAt).getTime() - Date.now();
  const hours = ms / 3600000;
  if (ms <= 0) return { label: 'Expired', color: 'text-gray-400', bg: 'bg-gray-100 opacity-60', pulse: false, hoursLeft: 0 };
  if (hours < 2) return { label: 'Urgent Rescue Needed', color: 'text-rose-600', bg: 'bg-rose-50', pulse: true, hoursLeft: hours };
  if (hours < 6) return { label: 'Expiring Soon', color: 'text-orange-600', bg: 'bg-orange-50', pulse: true, hoursLeft: hours };
  return { label: 'Available', color: 'text-emerald-600', bg: 'bg-emerald-50', pulse: false, hoursLeft: hours };
}

function ExpiryBadge({ expiryAt }) {
  const info = getExpiryInfo(expiryAt);
  const h = Math.floor(info.hoursLeft);
  const m = Math.floor((info.hoursLeft - h) * 60);
  const timeStr = info.hoursLeft === 0 ? 'Expired'
    : info.hoursLeft < 1 ? (m + 'm left')
    : (h + 'h ' + m + 'm left');
  return (
    <span className={['inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border', info.bg, info.color].join(' ')}>
      <span className={'w-1.5 h-1.5 rounded-full bg-current' + (info.pulse ? ' animate-pulse' : '')} />
      {info.label} · {timeStr}
    </span>
  );
}`;
  spliceAt(pos1, 0, insert);
  console.log('✅ getExpiryInfo + ExpiryBadge injected');
} else {
  console.log('⚠️  getExpiryInfo anchor not found');
}

// ──────────────────────────────────────────────────────
// 2. Add handleMarkListingCompleted + handleEditListing
//    before handleViewListingDetails
// ──────────────────────────────────────────────────────
const anchor2 = '  const handleViewListingDetails = (listing: any) => {\r\n    setSelectedListing(listing);\r\n    setIsListingDetailModalOpen(true);\r\n  };';
const pos2 = content.indexOf(anchor2);
if (pos2 > -1) {
  const newFns = `  const handleMarkListingCompleted = async (listingId, foodType) => {
    try {
      const { error } = await supabase
        .from('food_listings')
        .update({ status: 'Completed' })
        .eq('id', listingId);
      if (error) throw error;
      await supabase
        .from('redistribution_requests')
        .update({ status: 'Completed', escalation_status: 'Resolved' })
        .eq('listing_id', listingId);
      addNotification('Food rescue mission closed — redistribution completed!');
      setActivityFeed(prev => [{
        text: 'NGO pickup completed: ' + foodType + ' successfully redistributed.',
        time: 'Now',
        color: 'text-blue-500'
      }, ...prev.slice(0, 4)]);
      fetchFoodListings();
      fetchRedistributionRequests();
      refreshDashboardStats();
    } catch (err) {
      console.error('Mark Completed Error:', err);
      addNotification(err.message || 'Failed to mark as completed.');
    }
  };

  const handleEditListing = (listing) => {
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

  `;
  spliceAt(pos2, 0, newFns);
  console.log('✅ handleMarkListingCompleted + handleEditListing injected');
} else {
  console.log('⚠️  handleViewListingDetails anchor not found');
}

// ──────────────────────────────────────────────────────
// 3. Upgrade handleCreateListing to support edit mode
//    Find the end of the create path and upgrade it
// ──────────────────────────────────────────────────────
// Find the if(newListing) block and the setIsListingModalOpen below it
const oldCreate = `      if (newListing) {
        coordinateRescueMissions(newListing);
      }\r\n\r\n      setIsListingModalOpen(false);\r\n      setListingForm({\r\n        title: '',\r\n        description: '',\r\n        food_type: 'Cooked Meals',\r\n        category: 'Bakery',\r\n        quantity: '',\r\n        servings: '',\r\n        expiry_at: '',\r\n        pickup_window: '',\r\n        special_instructions: '',\r\n        latitude: null,\r\n        longitude: null,\r\n        image: null\r\n      });\r\n      fetchFoodListings();\r\n      addNotification("Food listing created successfully!");\r\n    } catch (error: any) {\r\n      console.error("Listing Error:", error);\r\n      alert(error.message);`;

const posOldCreate = content.indexOf(oldCreate);
if (posOldCreate > -1) {
  const newCreate = `      if (newListing) {
        coordinateRescueMissions(newListing);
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
      addNotification(editingListing ? 'Listing updated successfully!' : 'Food listing created successfully!');
    } catch (error: any) {
      console.error('Listing Error:', error);
      addNotification(error.message || 'Failed to save listing.');`;
  spliceAt(posOldCreate, oldCreate.length, newCreate);
  console.log('✅ handleCreateListing upgraded');
} else {
  console.log('⚠️  handleCreateListing old pattern not found');
}

// ──────────────────────────────────────────────────────
// 4. Upgrade isUrgent line
// ──────────────────────────────────────────────────────
const oldUrgent = `const isUrgent = (expiryDate.getTime() - Date.now()) < 3600000 * 4; // Less than 4 hours\r\n                                \r\n                                `;
const posUrgent = content.indexOf(oldUrgent);
if (posUrgent > -1) {
  const newUrgent = `const expiryInfo = getExpiryInfo(listing.expiry_at);
                                const isUrgent = expiryInfo.hoursLeft < 4;
                                `;
  spliceAt(posUrgent, oldUrgent.length, newUrgent);
  console.log('✅ isUrgent upgraded to expiryInfo');
} else {
  console.log('⚠️  isUrgent line not found');
}

// ──────────────────────────────────────────────────────
// 5. Replace urgent Badge (Urgent Pickup) with dynamic badges
// ──────────────────────────────────────────────────────
const oldBadge = `                                         {isUrgent && (\r\n                                           <Badge variant="danger" className="bg-rose-600 text-white border-none shadow-lg animate-pulse">\r\n                                              Urgent Pickup\r\n                                           </Badge>\r\n                                         )}`;
const posBadge = content.indexOf(oldBadge);
if (posBadge > -1) {
  const newBadge = `                                         {expiryInfo.hoursLeft < 2 && (
                                           <Badge variant="danger" className="bg-rose-600 text-white border-none shadow-lg animate-pulse">
                                              🚨 Urgent Rescue
                                           </Badge>
                                         )}
                                         {expiryInfo.hoursLeft >= 2 && expiryInfo.hoursLeft < 6 && (
                                           <Badge variant="warning" className="bg-orange-500 text-white border-none shadow-lg animate-pulse">
                                              ⚠ Expiring Soon
                                           </Badge>
                                         )}`;
  spliceAt(posBadge, oldBadge.length, newBadge);
  console.log('✅ Urgent badge upgraded to dynamic expiry badges');
} else {
  console.log('⚠️  Urgent Pickup badge not found');
}

// ──────────────────────────────────────────────────────
// 6. Upgrade status dot in overlay to reflect urgency color
// ──────────────────────────────────────────────────────
const oldDot = `                                            <div className="w-2 h-2 rounded-full bg-emerald-400" />\r\n                                            <span className="text-[10px] font-black text-white uppercase tracking-widest">{listing.status}</span>`;
const posDot = content.indexOf(oldDot);
if (posDot > -1) {
  const newDot = `                                            <div className={'w-2 h-2 rounded-full ' + (expiryInfo.hoursLeft < 2 ? 'bg-rose-400 animate-pulse' : expiryInfo.hoursLeft < 6 ? 'bg-orange-400 animate-pulse' : 'bg-emerald-400')} />
                                            <span className="text-[10px] font-black text-white uppercase tracking-widest">{listing.status}</span>`;
  spliceAt(posDot, oldDot.length, newDot);
  console.log('✅ Status dot upgraded to urgency color');
} else {
  console.log('⚠️  Status dot not found');
}

// ──────────────────────────────────────────────────────
// 7. Inject ExpiryBadge + action buttons after the stats grid in listing cards
//    Find "Active Monitoring" block and replace
// ──────────────────────────────────────────────────────
const oldActions = `                                        <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                           <div className="flex items-center gap-2">
                                              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                 <Activity size={14} />
                                              </div>
                                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Monitoring</span>
                                           </div>
                                           <Button \n                                             onClick={() => userProfile?.category === 'acceptor' ? setSelectedListing(listing) : handleViewListingDetails(listing.id)}\n                                             className="rounded-xl bg-black px-6 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:bg-emerald-600 hover:shadow-emerald-500/20 transition-all"\n                                           >\n                                             {userProfile?.category === 'acceptor' ? 'Accept Rescue' : 'View Logistics'} <ChevronRight size={12} />\n                                           </Button>\n                                        </div>`;

const posActions = content.indexOf(oldActions);
if (posActions > -1) {
  const newActions = `                                        {/* Expiry Indicator */}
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
                                                <CheckCircle size={12} className="mr-1 inline" /> Mark Completed
                                              </Button>
                                            </div>
                                          ) : userProfile?.category === 'donor' && listing.status === 'Completed' ? (
                                            <div className="flex items-center gap-2 w-full">
                                              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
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
                                        </div>`;
  spliceAt(posActions, oldActions.length, newActions);
  console.log('✅ Action buttons + ExpiryBadge injected into listing cards');
} else {
  console.log('⚠️  Active Monitoring block not found — trying alt...');
  // Try alternate
  const altPos = content.indexOf('Active Monitoring</span>');
  console.log('  Alt Active Monitoring position:', altPos);
}

// ──────────────────────────────────────────────────────
// 8. Update listing modal title for edit vs create mode
// ──────────────────────────────────────────────────────
const oldFoodBatch = 'New Food Batch\r\n                           </Button>';
const posFoodBatch = content.indexOf(oldFoodBatch);
if (posFoodBatch < 0) console.log('⚠️  New Food Batch button not found (ok, this was the add button)');
// Find modal H3 title — look for any h3 with Publish text nearby
const modalH3Search = content.indexOf('<h3 className="text-3xl font-black');
const modalH3Alt = content.indexOf('Publish Surplus Batch');
console.log('Modal H3 at:', modalH3Search, 'Publish button at:', modalH3Alt);
if (modalH3Alt > -1) {
  // The modal h3 title text — look for text in a 600-char window before the submit button
  const window = content.substring(modalH3Alt - 600, modalH3Alt);
  const h3In = window.lastIndexOf('<h3 ');
  if (h3In > -1) {
    const absH3 = modalH3Alt - 600 + h3In;
    const h3End = content.indexOf('</h3>', absH3);
    if (h3End > -1) {
      const h3Block = content.substring(absH3, h3End + 5);
      console.log('Found H3:', JSON.stringify(h3Block));
    }
  }
}

// ──────────────────────────────────────────────────────
// 9. Update submit button text
// ──────────────────────────────────────────────────────
const oldSubmit = `{isSubmitting ? 'Processing...' : 'Publish Surplus Batch'}`;
const posSubmit = content.indexOf(oldSubmit);
if (posSubmit > -1) {
  spliceAt(posSubmit, oldSubmit.length, `{isSubmitting ? (editingListing ? 'Updating...' : 'Processing...') : (editingListing ? 'Update Listing' : 'Publish Surplus Batch')}`);
  console.log('✅ Submit button text upgraded');
} else {
  console.log('⚠️  Submit button text not found');
}

// ──────────────────────────────────────────────────────
// 10. Fix the broken AI escalation template literal (the . + concat syntax)
// ──────────────────────────────────────────────────────
const brokenConcat = `'Deadline: ' + (reportForm.expiry_deadline || 'urgent'). + ' Be urgent and action-oriented.'`;
const posConcat = content.indexOf(brokenConcat);
if (posConcat > -1) {
  spliceAt(posConcat, brokenConcat.length, `'Deadline: ' + (reportForm.expiry_deadline || 'urgent') + '. Be urgent and action-oriented.'`);
  console.log('✅ Fixed broken AI prompt concat syntax');
} else {
  console.log('⚠️  Broken concat not found (may already be correct)');
}

// Save
fs.writeFileSync(filePath, content, 'utf-8');
console.log('\n✅ Patch 2 complete. Total changes:', changes);
