const fs = require('fs');
const path = 'c:\\Users\\lenovo\\Documents\\HACKATHON\\team-30\\src\\components\\Dashboard.tsx';
let content = fs.readFileSync(path, 'utf8');
let lines = content.split('\n');

// 1. Fix handleRequestRedistribution
const startIdx = lines.findIndex(line => line.includes('const handleRequestRedistribution = async (e: React.FormEvent) => {'));
if (startIdx !== -1) {
    // Find the matching closing brace
    let endIdx = -1;
    let braceCount = 0;
    for (let i = startIdx; i < lines.length; i++) {
        if (lines[i].includes('{')) braceCount++;
        if (lines[i].includes('}')) braceCount--;
        if (braceCount === 0 && i > startIdx) {
            endIdx = i;
            break;
        }
    }
    
    if (endIdx !== -1) {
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
      alert(error.message || "Failed to publish escalation.");
    } finally {
      setIsReporting(false);
    }
  };`;
        lines.splice(startIdx, (endIdx - startIdx + 1), newHandle);
    }
}

// 2. Update Select Categories
const selectStartIdx = lines.findIndex(line => line.includes("<SelectContent className=\"bg-white border-gray-100 rounded-2xl shadow-2xl\">"));
if (selectStartIdx !== -1) {
    let selectEndIdx = -1;
    for (let i = selectStartIdx; i < lines.length; i++) {
        if (lines[i].includes('</SelectContent>')) {
            selectEndIdx = i;
            break;
        }
    }
    
    if (selectEndIdx !== -1) {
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
        lines.splice(selectStartIdx, (selectEndIdx - selectStartIdx + 1), newSelect);
    }
}

fs.writeFileSync(path, lines.join('\n'));
console.log("Success");
