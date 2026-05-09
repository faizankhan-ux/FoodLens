const fs = require('fs');
const path = 'c:\\Users\\lenovo\\Documents\\HACKATHON\\team-30\\src\\components\\Dashboard.tsx';
let content = fs.readFileSync(path, 'utf8');
let lines = content.split('\n');

// 1. Fix fetchSettings (lines 431-463)
const newFetchSettings = `  const fetchSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error) {
        console.warn('user_settings not available, using default preferences');
        setUserSettings({
          redistribution_alerts: true,
          listing_notifications: true,
          impact_reports: true,
          logistics_tracking: true,
          ai_auto_analysis: true,
          realtime_updates: true,
          public_contributions: true,
          theme: 'light'
        });
        return;
      }

      if (data) {
        setUserSettings(data);
      }
    } catch (err) {
      console.error('Fetch Settings Error:', err);
    }
  };`;

lines.splice(430, 33, newFetchSettings);

// 2. Fix handleRequestRedistribution (lines 1129-1150 in ORIGINAL file)
// Since I removed lines above, I need to recalculate.
// Removed 33 lines, added 34 lines. Net +1.
// Wait, I replaced 33 with 34? No, I'll just find the function by string.

content = lines.join('\n');

const oldHandle = `  const handleRequestRedistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReporting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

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
        severity: reportForm.severity,
        status: 'Active'
      }]);`;

const newHandle = `  const handleRequestRedistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.type || !reportForm.location_name || !reportForm.description) {
      addNotification("Please fill in all required operational fields.");
      return;
    }

    setIsReporting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No authenticated user found");

      const lat = reportForm.latitude || (Math.random() * 0.05 + 15.34); 
      const lng = reportForm.longitude || (Math.random() * 0.05 + 75.10);

      const priorityMap = {
        'Low': 'low',
        'Medium': 'medium',
        'High': 'high',
        'Critical': 'critical'
      };

      const payload = {
        reported_by: user.id,
        requester_id: user.id,
        category: reportForm.type,
        title: \`ESCALATION: \${reportForm.type}\`,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        priority_level: priorityMap[reportForm.severity] || 'medium',
        severity: reportForm.severity,
        escalation_status: 'Pending',
        status: 'Active'
      };

      const { error } = await supabase
        .from('redistribution_requests')
        .insert([payload]);

      if (error) throw error;

      setReportSuccess(true);
      addNotification("Operational escalation published successfully!");
      fetchRedistributionRequests();
    } catch (error) {
      console.error("Escalation Error:", error);
      alert(error.message);
    } finally {
      setIsReporting(false);
    }
  };`;

// Use simple replace for the rest
content = content.replace(oldHandle, newHandle);

// 3. Update Categories Select
const oldSelect = `                          <SelectContent className="bg-white border-gray-100 rounded-2xl shadow-2xl">
                            {[
                              'Cooked Meals', 'Bakery Surplus', 'Expiring Inventory', 'Cold Storage Failure',
                              'NGO Pickup Delay', 'Excess Catering Food', 'Emergency Food Donation',
                              'Community Kitchen Support', 'Delivery Coordination Issue', 'Volunteer Assistance Needed',
                              'Large Quantity Redistribution', 'Urgent Spoilage Risk', 'Shelter Supply Request',
                              'Festival/Event Leftovers', 'Refrigeration Breakdown'
                            ].map(type => (
                              <SelectItem key={type} value={type} className="font-bold text-gray-800 focus:bg-emerald-50 focus:text-emerald-700 py-3 cursor-pointer">
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>`;

const newSelect = `                          <SelectContent className="bg-white border-gray-100 rounded-[24px] shadow-2xl p-2 max-h-[400px] overflow-y-auto no-scrollbar">
                            {[
                              'Cold Storage Failure', 'NGO Pickup Delay', 'Excess Catering Food',
                              'Expiring Inventory', 'Emergency Donation Needed', 'Volunteer Assistance Needed',
                              'Delivery Coordination Issue', 'Large Quantity Redistribution', 'Shelter Supply Request',
                              'Urgent Food Spoilage Risk', 'Festival/Event Leftovers', 'Refrigeration Breakdown',
                              'NGO Capacity Full', 'Pickup Vehicle Unavailable', 'Food Safety Concern',
                              'Community Kitchen Support'
                            ].map(type => (
                              <SelectItem key={type} value={type} className="font-bold text-gray-800 focus:bg-emerald-50 focus:text-emerald-700 py-4 px-4 rounded-xl cursor-pointer transition-colors mb-1 last:mb-0">
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                  {type}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>`;

content = content.replace(oldSelect, newSelect);

fs.writeFileSync(path, content);
console.log("Success");
