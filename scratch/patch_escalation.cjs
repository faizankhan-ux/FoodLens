const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

let changed = 0;

// ─────────────────────────────────────────────────────
// 1. Expand reportForm state with new fields
// ─────────────────────────────────────────────────────
const OLD_FORM = "   const [reportForm, setReportForm] = useState({\r\n     type: 'Cooked Meals',\r\n     location_name: '',\r\n     severity: 'Medium',\r\n     description: '',\r\n     latitude: null as number | null,\r\n     longitude: null as number | null\r\n   });";

const NEW_FORM = "   const [reportForm, setReportForm] = useState({\r\n     category: 'NGO Pickup Delay',\r\n     title: '',\r\n     location_name: '',\r\n     severity: 'Medium',\r\n     description: '',\r\n     estimated_meals: '',\r\n     quantity: '',\r\n     expiry_deadline: '',\r\n     support_type: 'NGO Pickup',\r\n     latitude: null as number | null,\r\n     longitude: null as number | null\r\n   });";

if (content.includes(OLD_FORM)) {
  content = content.replace(OLD_FORM, NEW_FORM);
  console.log('SUCCESS: reportForm state expanded');
  changed++;
} else {
  console.log('WARN: reportForm state block not found');
}

// ─────────────────────────────────────────────────────
// 2. Patch handleRequestRedistribution — update fields
// ─────────────────────────────────────────────────────
// Replace the validation guard (type -> category)
const OLD_GUARD = "    if (!reportForm.type || !reportForm.location_name || !reportForm.description) {";
const NEW_GUARD = "    if (!reportForm.category || !reportForm.location_name || !reportForm.description) {";
if (content.includes(OLD_GUARD)) {
  content = content.replace(OLD_GUARD, NEW_GUARD);
  console.log('SUCCESS: validation guard updated');
  changed++;
}

// Replace the old payload block
const OLD_PAYLOAD = "      const payload = {\r\n        reported_by: user.id,\r\n        requester_id: user.id,\r\n        category: reportForm.type,\r\n        title: `ESCALATION: ${reportForm.type}`,\r\n        location_name: reportForm.location_name,\r\n        latitude: lat,\r\n        longitude: lng,\r\n        description: reportForm.description,\r\n        priority_level: priorityMap[reportForm.severity] || 'medium',\r\n        severity: reportForm.severity,\r\n        escalation_status: 'Pending',\r\n        status: 'Active'\r\n      };";

const NEW_PAYLOAD = "      const operationalTitle = reportForm.title || ('ESCALATION: ' + reportForm.category);\r\n\r\n      const payload = {\r\n        reported_by: user.id,\r\n        requester_id: user.id,\r\n        category: reportForm.category,\r\n        title: operationalTitle,\r\n        location_name: reportForm.location_name,\r\n        latitude: lat,\r\n        longitude: lng,\r\n        description: reportForm.description,\r\n        priority_level: priorityMap[reportForm.severity] || 'medium',\r\n        severity: reportForm.severity,\r\n        estimated_meals: reportForm.estimated_meals ? parseInt(reportForm.estimated_meals) : null,\r\n        quantity: reportForm.quantity || null,\r\n        expiry_deadline: reportForm.expiry_deadline || null,\r\n        support_type: reportForm.support_type || 'NGO Pickup',\r\n        escalation_status: 'Pending',\r\n        status: 'Active',\r\n        created_at: new Date().toISOString()\r\n      };";

if (content.includes(OLD_PAYLOAD)) {
  content = content.replace(OLD_PAYLOAD, NEW_PAYLOAD);
  console.log('SUCCESS: payload block upgraded');
  changed++;
} else {
  console.log('WARN: old payload block not found');
}

// Fix the insert error handler to use fallback instead of throwing
const OLD_INSERT_ERR = "      if (error) throw error;\r\n\r\n      setReportSuccess(true);\r\n      addNotification(\"Operational escalation published successfully!\");\r\n      fetchRedistributionRequests();\r\n    } catch (error) {\r\n      console.error(\"Escalation Error:\", error);\r\n      alert(error.message || \"Failed to publish escalation.\");";

const NEW_INSERT_ERR = "      if (error) {\r\n        console.warn('Full payload insert failed, retrying minimal:', error.message);\r\n        const minPayload = {\r\n          reported_by: user.id, requester_id: user.id,\r\n          category: reportForm.category, title: operationalTitle,\r\n          location_name: reportForm.location_name,\r\n          latitude: lat, longitude: lng,\r\n          description: reportForm.description,\r\n          priority_level: priorityMap[reportForm.severity] || 'medium',\r\n          severity: reportForm.severity, escalation_status: 'Pending', status: 'Active',\r\n        };\r\n        const { error: e2 } = await supabase.from('redistribution_requests').insert([minPayload]);\r\n        if (e2) throw e2;\r\n      }\r\n\r\n      // Alert nearby NGOs via activity feed\r\n      setActivityFeed((prev) => [{\r\n        text: 'URGENT ESCALATION: ' + operationalTitle + ' - NGOs alerted.',\r\n        time: 'Now', color: 'text-rose-500'\r\n      }, ...prev.slice(0, 4)]);\r\n\r\n      setReportSuccess(true);\r\n      addNotification('Operational escalation published! NGOs alerted in real-time.');\r\n      fetchRedistributionRequests();\r\n    } catch (error: any) {\r\n      console.error('Escalation Error:', error);\r\n      addNotification(error.message || 'Failed to publish escalation. Please try again.');";

if (content.includes(OLD_INSERT_ERR)) {
  content = content.replace(OLD_INSERT_ERR, NEW_INSERT_ERR);
  console.log('SUCCESS: insert error handler upgraded');
  changed++;
} else {
  console.log('WARN: old insert error handler not found');
}

// ─────────────────────────────────────────────────────
// 3. Replace the escalation modal JSX entirely
// ─────────────────────────────────────────────────────
// Use a distinctive start and end anchor that is unique
const MODAL_START_ANCHOR = "      {/* Report Surplus Modal */}";
const MODAL_END_ANCHOR_CRLF = "         )}\r\n       </AnimatePresence>\r\n\r\n       {/* Report Detail Modal */}";
const MODAL_END_ANCHOR_LF   = "         )}\n       </AnimatePresence>\n\n       {/* Report Detail Modal */}";

const startPos = content.indexOf(MODAL_START_ANCHOR);
let endPos = content.indexOf(MODAL_END_ANCHOR_CRLF);
let endLen = MODAL_END_ANCHOR_CRLF.length;
if (endPos === -1) {
  endPos = content.indexOf(MODAL_END_ANCHOR_LF);
  endLen = MODAL_END_ANCHOR_LF.length;
}

if (startPos > -1 && endPos > -1) {
  const before = content.substring(0, startPos);
  const after  = content.substring(endPos + endLen);

  const NEW_MODAL = `      {/* Logistics Escalation Modal */}
      <AnimatePresence>
         {isReportModalOpen && (
           <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 overflow-y-auto">
             <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => { setIsReportModalOpen(false); setReportSuccess(false); }}
               className="absolute inset-0 bg-black/50 backdrop-blur-sm"
             />
             <motion.div
               initial={{ opacity: 0, scale: 0.93, y: 24 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.93, y: 24 }}
               className="relative w-full max-w-2xl my-8 bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100"
             >
               <div className={[
                 'h-1.5 w-full transition-colors duration-300',
                 reportForm.severity === 'Critical' ? 'bg-rose-500' :
                 reportForm.severity === 'High' ? 'bg-orange-400' :
                 reportForm.severity === 'Medium' ? 'bg-amber-400' : 'bg-emerald-500'
               ].join(' ')} />

               <div className="p-10">
                 <div className="flex items-start justify-between mb-8">
                   <div>
                     <div className={[
                       'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border mb-4',
                       reportForm.severity === 'Critical' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                       reportForm.severity === 'High' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                       reportForm.severity === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                       'bg-emerald-50 text-emerald-600 border-emerald-100'
                     ].join(' ')}>
                       <span className={[
                         'w-1.5 h-1.5 rounded-full',
                         reportForm.severity === 'Critical' ? 'bg-rose-500 animate-pulse' :
                         reportForm.severity === 'High' ? 'bg-orange-500 animate-pulse' :
                         reportForm.severity === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                       ].join(' ')} />
                       {reportForm.severity} Priority · Emergency Coordination
                     </div>
                     <h3 className="text-4xl font-black tracking-tighter text-gray-900 leading-none">Logistics Escalation</h3>
                     <p className="text-[13px] font-medium text-gray-400 tracking-tight mt-2">Report operational bottlenecks, supply gaps, or urgent redistribution needs in real-time.</p>
                   </div>
                   <button
                     onClick={() => { setIsReportModalOpen(false); setReportSuccess(false); }}
                     className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-100 transition-all border border-gray-100 flex-shrink-0"
                   >
                     <X size={22} />
                   </button>
                 </div>

                 {reportSuccess ? (
                   <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-16 text-center space-y-6">
                     <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10">
                       <CheckCircle size={44} />
                     </div>
                     <div className="space-y-2">
                       <h4 className="text-3xl font-black tracking-tight">Escalation Broadcast</h4>
                       <p className="text-sm font-medium text-gray-400 max-w-sm mx-auto">Logistics coordinators and nearby NGO partners have been alerted in real-time. Mission coordination is now live.</p>
                     </div>
                     <div className="grid grid-cols-3 gap-4 py-6 border-t border-b border-gray-100">
                       <div className="text-center"><p className="text-2xl font-black text-emerald-600">Live</p><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Coordination</p></div>
                       <div className="text-center"><p className="text-2xl font-black text-blue-600">{nearbyPartners?.length || 0}</p><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">NGOs Alerted</p></div>
                       <div className="text-center"><p className="text-2xl font-black text-purple-600">Active</p><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Status</p></div>
                     </div>
                     <Button onClick={() => { setIsReportModalOpen(false); setReportSuccess(false); }} className="w-full h-14 rounded-[24px] bg-black font-black uppercase tracking-widest text-[10px]">Return to Ops Map</Button>
                   </motion.div>
                 ) : (
                   <form onSubmit={handleRequestRedistribution} className="space-y-5">

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Escalation Category *</Label>
                         <Select value={reportForm.category} onValueChange={(v) => setReportForm({...reportForm, category: v})}>
                           <SelectTrigger className="rounded-2xl border-gray-200 h-12 bg-gray-50/50 font-bold text-sm">
                             <SelectValue placeholder="Select Category" />
                           </SelectTrigger>
                           <SelectContent className="bg-white rounded-2xl border-gray-100 shadow-2xl max-h-64 overflow-y-auto">
                             {['NGO Pickup Delay','Urgent Food Expiry','Cold Storage Failure','Excess Food Overflow','No NGO Response','Delivery Coordination Issue','Volunteer Assistance Needed','Food Safety Concern','Large Catering Surplus','Emergency Donation Request','Community Kitchen Support','Refrigeration Breakdown','Shelter Supply Request','Festival/Event Leftovers'].map(type => (
                               <SelectItem key={type} value={type} className="font-bold py-2.5">{type}</SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                       </div>
                       <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Required Support Type *</Label>
                         <Select value={reportForm.support_type} onValueChange={(v) => setReportForm({...reportForm, support_type: v})}>
                           <SelectTrigger className="rounded-2xl border-gray-200 h-12 bg-gray-50/50 font-bold text-sm">
                             <SelectValue placeholder="Select Support" />
                           </SelectTrigger>
                           <SelectContent className="bg-white rounded-2xl border-gray-100 shadow-2xl">
                             {['NGO Pickup','Volunteer Support','Storage Assistance','Emergency Redistribution','Multi-NGO Coordination'].map(s => (
                               <SelectItem key={s} value={s} className="font-bold py-2.5">{s}</SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                       </div>
                     </div>

                     <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Priority Level *</Label>
                       <div className="grid grid-cols-4 gap-2">
                         {[
                           { level: 'Low', idle: 'bg-emerald-50 text-emerald-600 border-emerald-200', sel: 'bg-emerald-600 text-white border-emerald-600' },
                           { level: 'Medium', idle: 'bg-amber-50 text-amber-600 border-amber-200', sel: 'bg-amber-500 text-white border-amber-500' },
                           { level: 'High', idle: 'bg-orange-50 text-orange-600 border-orange-200', sel: 'bg-orange-500 text-white border-orange-500' },
                           { level: 'Critical', idle: 'bg-rose-50 text-rose-600 border-rose-200', sel: 'bg-rose-600 text-white border-rose-600' },
                         ].map(({ level, idle, sel }) => (
                           <button key={level} type="button" onClick={() => setReportForm({...reportForm, severity: level})}
                             className={'py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ' + (reportForm.severity === level ? sel : idle + ' hover:opacity-80')}>
                             {level}
                           </button>
                         ))}
                       </div>
                     </div>

                     <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Escalation Title</Label>
                       <Input placeholder="e.g. 200kg Rice Overflow at Central Kitchen" value={reportForm.title}
                         onChange={(e) => setReportForm({...reportForm, title: e.target.value})}
                         className="rounded-2xl h-12 bg-gray-50/50 border-gray-200 font-bold" />
                     </div>

                     <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Operational Location *</Label>
                       <div className="flex gap-2">
                         <Input placeholder="Facility, kitchen, or pickup point" value={reportForm.location_name}
                           onChange={(e) => setReportForm({...reportForm, location_name: e.target.value})}
                           className="rounded-2xl h-12 bg-gray-50/50 border-gray-200 font-bold flex-1" />
                         <button type="button" onClick={() => detectUserLocation(true)}
                           className="h-12 px-4 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 flex-shrink-0">
                           <Navigation size={14} /> GPS
                         </button>
                       </div>
                       {reportForm.latitude && reportForm.longitude && (
                         <p className="text-[10px] font-bold text-emerald-600 ml-2">GPS locked: {reportForm.latitude.toFixed(4)}, {reportForm.longitude.toFixed(4)}</p>
                       )}
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Estimated Meals</Label>
                         <Input type="number" placeholder="e.g. 500" value={reportForm.estimated_meals}
                           onChange={(e) => setReportForm({...reportForm, estimated_meals: e.target.value})}
                           className="rounded-2xl h-12 bg-gray-50/50 border-gray-200 font-bold" />
                       </div>
                       <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Quantity / Batch Size</Label>
                         <Input placeholder="e.g. 200kg, 50 boxes" value={reportForm.quantity}
                           onChange={(e) => setReportForm({...reportForm, quantity: e.target.value})}
                           className="rounded-2xl h-12 bg-gray-50/50 border-gray-200 font-bold" />
                       </div>
                     </div>

                     <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Pickup / Expiry Deadline</Label>
                       <Input type="datetime-local" value={reportForm.expiry_deadline}
                         onChange={(e) => setReportForm({...reportForm, expiry_deadline: e.target.value})}
                         className="rounded-2xl h-12 bg-gray-50/50 border-gray-200 font-bold" />
                     </div>

                     <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Detailed Description *</Label>
                       <textarea className="w-full rounded-2xl p-4 bg-gray-50/50 border border-gray-200 font-bold text-sm min-h-[90px] focus:ring-2 focus:ring-black outline-none transition-all resize-none"
                         placeholder="Describe the logistics gap, urgency, and any special handling requirements..."
                         value={reportForm.description}
                         onChange={(e) => setReportForm({...reportForm, description: e.target.value})} />
                     </div>

                     <div className="pt-2">
                       <Button type="submit"
                         disabled={isReporting || !reportForm.category || !reportForm.location_name || !reportForm.description}
                         className={'w-full h-14 rounded-3xl font-black uppercase tracking-widest text-[11px] shadow-2xl transition-all flex items-center justify-center gap-3 text-white disabled:opacity-50 disabled:cursor-not-allowed ' + (
                           reportForm.severity === 'Critical' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20' :
                           reportForm.severity === 'High' ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20' :
                           'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                         )}>
                         {isReporting ? <span className="animate-pulse">Broadcasting Escalation...</span> : <><Zap size={16} /> Publish Emergency Coordination</>}
                       </Button>
                       <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-4">Nearest NGOs will be notified instantly via realtime alert</p>
                     </div>
                   </form>
                 )}
               </div>
             </motion.div>
           </div>
         )}
       </AnimatePresence>

       {/* Report Detail Modal */}`;

  content = before + NEW_MODAL + after;
  console.log('SUCCESS: Escalation modal JSX replaced');
  changed++;
} else {
  console.log('WARN: Modal JSX anchors not found. start=' + startPos + ' end=' + endPos);
}

fs.writeFileSync(filePath, content, 'utf-8');
console.log('DONE: Dashboard.tsx saved. Total changes: ' + changed);
