const fs = require('fs');

let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const startStr = '{/* Report Surplus Modal */}';
const start = code.indexOf(startStr);
const endStr = '{/* Create Food Listing Modal */}';
const end = code.indexOf(endStr);

const newModal = `        {/* Report Surplus Modal */}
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
                                  className={\`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all \${
                                    reportForm.severity === lvl ? (
                                      lvl === 'Low' ? 'border-emerald-500 bg-emerald-50 text-emerald-600' :
                                      lvl === 'Medium' ? 'border-amber-500 bg-amber-50 text-amber-600' :
                                      lvl === 'High' ? 'border-orange-500 bg-orange-50 text-orange-600' :
                                      'border-rose-500 bg-rose-50 text-rose-600'
                                    ) : 'border-gray-100 bg-gray-50/50 text-gray-400 hover:bg-gray-100'
                                  }\`}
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
                                className={\`absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest transition-colors \${isLocating ? 'text-blue-500 animate-pulse' : 'text-emerald-600 hover:text-emerald-700'} \${isLocating ? 'cursor-not-allowed opacity-50' : ''}\`}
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
                                        onClick={() => selectSearchLocation(result, true)}
                                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 flex items-center gap-3"
                                      >
                                        <MapPin size={14} className="text-gray-400 shrink-0" />
                                        <span className="truncate">{result.display_name}</span>
                                      </button>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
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
                        <Button variant="outline" type="button" onClick={() => setIsReportModalOpen(false)} className="flex-1 py-6 h-auto font-black uppercase tracking-widest text-[10px] rounded-2xl">Cancel</Button>
                        <Button 
                          disabled={isReporting}
                          type="submit"
                          className="flex-1 py-6 h-auto bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:shadow-2xl transition-all"
                        >
                          {isReporting ? 'Logging Escalation...' : 'Submit Emergency Request'}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
  
        {/* Create Food Listing Modal */}`;

code = code.substring(0, start) + newModal + code.substring(end + endStr.length);

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('replaced!');
